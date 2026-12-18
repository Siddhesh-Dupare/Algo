import "dotenv/config";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.NVIDIA_API_KEY,
  baseURL: "https://integrate.api.nvidia.com/v1",
});

export async function collectCompletionText(completion) {
  if (typeof completion?.[Symbol.asyncIterator] === "function") {
    const content = [];
    for await (const chunk of completion) {
      const text = chunk.choices?.[0]?.delta?.content;
      if (typeof text === "string") content.push(text);
    }
    return content.join("");
  }

  const text = completion?.choices?.[0]?.message?.content;
  return typeof text === "string" ? text : "";
}

export function createGenerateJsonHandler(modelClient = openai) {
  return async (request, response) => {
    try {
      const { code } = request.body;

      if (!code) {
        return response.status(400).json({
          success: false,
          message: "Code is required",
        });
      }

      const completion = await modelClient.chat.completions.create({
        model: "nvidia/nemotron-3-ultra-550b-a55b",
        messages: [
          {
            role: "system",
            content: "You are required to generate JSON file for the given code",
          },
          {
            role: "user",
            content: `Analyze this json code and return JSON: \n\n${code}`,
          },
        ],
        temperature: 1,
        max_tokens: 16384,
      });

      const result = await collectCompletionText(completion);
      if (!result.trim()) {
        throw new Error("The model returned an empty completion.");
      }

      return response.status(200).json({
        success: true,
        message: "JSON generated",
        generatedJson: result,
      });
    } catch (error) {
      console.error("Failed to generate JSON:", error);

      return response.status(500).json({
        success: false,
        message: "Failed to generate JSON",
        errors: error instanceof Error ? error.message : "Unknown generation error",
      });
    }
  };
}

export const generate_json = createGenerateJsonHandler();
