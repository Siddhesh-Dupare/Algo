import { NextResponse } from "next/server";

export const runtime = "nodejs";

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

  const { filename, code } = body as Record<string, unknown>;
  if (typeof filename !== "string" || typeof code !== "string") {
    return NextResponse.json(
      { error: "Both filename and code are required." },
      { status: 400 },
    );
  }

  const generatorUrl = (
    process.env.GENERATOR_API_URL ?? "http://127.0.0.1:8000"
  ).replace(/\/$/, "");

  try {
    const response = await fetch(`${generatorUrl}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename, code }),
      cache: "no-store",
    });

    return new Response(await response.text(), {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch (error) {
    console.error("Unable to reach the generator service.", error);
    return NextResponse.json(
      {
        error:
          "Generator service is unavailable. Start the generator API and retry.",
      },
      { status: 503 },
    );
  }
}
