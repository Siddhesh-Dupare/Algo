import "dotenv/config";
import OpenAI from "openai";

const apiKey = process.env.NVIDIA_API_KEY;
if (!apiKey) {
  console.error("NVIDIA_API_KEY is not configured.");
  process.exitCode = 1;
} else {
  const client = new OpenAI({
    apiKey,
    baseURL: "https://integrate.api.nvidia.com/v1",
  });

  try {
    const completion = await client.chat.completions.create(
      {
        model: "minimaxai/minimax-m3.1-flash",
        messages: [
          {
            role: "system",
            content:
              "Return only one valid JSON object. No markdown or extra text.",
          },
          {
            role: "user",
            content:
              'Return a JSON object with one property: {"model_test":"ok"}',
          },
        ],
        temperature: 0,
        max_tokens: 128,
        stream: false,
      },
      { timeout: 90_000 },
    );

    const choice = completion.choices[0];
    if (!choice) {
      throw new Error("The API returned no completion choices.");
    }
    if (choice.finish_reason === "length") {
      throw new Error("The model response reached the token limit.");
    }

    const content = choice.message.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new Error("The model returned empty content.");
    }

    let result;
    try {
      result = JSON.parse(content);
    } catch {
      throw new Error(
        `The model did not return valid JSON. Response: ${content}`,
      );
    }

    if (
      typeof result !== "object" ||
      result === null ||
      Array.isArray(result)
    ) {
      throw new Error(
        "The model response is valid JSON, but it is not an object.",
      );
    }

    console.log("Model JSON test passed:", JSON.stringify(result));
  } catch (error) {
    console.error(
      "Model JSON test failed:",
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  }
}
