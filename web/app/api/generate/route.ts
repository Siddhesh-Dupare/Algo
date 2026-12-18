import Groq from "groq-sdk";
import { NextResponse } from "next/server";

import { SYSTEM_PROMPT } from "./prompt";
import { InvalidAnimationError, normalizeAnimation } from "./schema";

export const runtime = "nodejs";

const MODEL = "qwen/qwen3.8-27b";
const MAX_COMPLETION_TOKENS = 8192;
const MAX_CODE_LENGTH = 100_000;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseModelJson(content: string): unknown {
  const trimmed = content.trim();
  const withoutFence = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    return JSON.parse(withoutFence) as unknown;
  } catch {
    throw new InvalidAnimationError("Generator returned invalid JSON.");
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be an object." },
      { status: 400 },
    );
  }

  if (!isObject(body)) {
    return NextResponse.json(
      { error: "Request body must be an object." },
      { status: 400 },
    );
  }

  const { filename, code } = body;
  if (
    typeof filename !== "string" ||
    filename.length < 1 ||
    filename.length > 255 ||
    typeof code !== "string" ||
    code.length < 1 ||
    code.length > MAX_CODE_LENGTH
  ) {
    return NextResponse.json(
      {
        error:
          "Filename and source code are required; filenames must be at most 255 characters and code at most 100 KB.",
      },
      { status: 422 },
    );
  }
  if (!code.trim()) {
    return NextResponse.json(
      { error: "Source code cannot be blank." },
      { status: 422 },
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY is not configured.");
    return NextResponse.json(
      { error: "The AI generator is not configured." },
      { status: 500 },
    );
  }

  try {
    const groq = new Groq({ apiKey });
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Create a visualization for ${filename}.\n\nSource code:\n${code}`,
        },
      ],
      model: MODEL,
      temperature: 0.6,
      max_completion_tokens: MAX_COMPLETION_TOKENS,
      top_p: 0.95,
      stream: false,
      reasoning_effort: "default",
    });

    const choice = completion.choices[0];
    if (!choice) {
      throw new InvalidAnimationError("The model returned no completion.");
    }
    if (choice.finish_reason === "length") {
      throw new InvalidAnimationError(
        `The model response exceeded the ${MAX_COMPLETION_TOKENS}-token limit. Try a shorter source file.`,
      );
    }

    const content = choice.message.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new InvalidAnimationError(
        "The model returned an empty completion.",
      );
    }

    const animation = normalizeAnimation(parseModelJson(content));
    return NextResponse.json({ animation });
  } catch (error) {
    console.error(`Failed to generate an animation for ${filename}.`, error);

    const status =
      isObject(error) &&
      typeof error.status === "number" &&
      error.status === 429
        ? 429
        : 502;
    const detail =
      error instanceof Error
        ? error.message
        : "The AI generator could not process this file.";
    return NextResponse.json({ detail }, { status });
  }
}
