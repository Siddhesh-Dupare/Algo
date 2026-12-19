import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import OpenAI from "openai";

import { SYSTEM_PROMPT } from "../src/controller/generate.controller.js";

const supportedActions = ["initialization", "comparison", "update", "result"];
const apiKey = process.env.NVIDIA_API_KEY;
if (!apiKey) {
  console.error("NVIDIA_API_KEY is not configured.");
  process.exitCode = 1;
} else {
  const code = `#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    vector<int> nums = {2, 1, 5, 1, 3, 2};
    int k = 3;
    int windowSum = 0;

    for (int i = 0; i < k; i++) {
        windowSum += nums[i];
    }

    int maxSum = windowSum;
    int maxStart = 0;

    for (int right = k; right < nums.size(); right++) {
        windowSum += nums[right] - nums[right - k];
        if (windowSum > maxSum) {
            maxSum = windowSum;
            maxStart = right - k + 1;
        }
    }

    cout << "Maximum window sum: " << maxSum << endl;
    cout << "Window starts at index: " << maxStart << endl;
    return 0;
}`;

  const client = new OpenAI({
    apiKey,
    baseURL: "https://integrate.api.nvidia.com/v1",
    timeout: 180_000,
  });

  try {
    const completion = await client.chat.completions.create({
      model: "minimaxai/minimax-m3.1-flash",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Create a step-by-step visualization for this source code:\n\n${code}`,
        },
      ],
      temperature: 1,
      max_tokens: 16_384,
      stream: false,
    });

    const choice = completion.choices[0];
    if (!choice) {
      throw new Error("The API returned no completion choices.");
    }
    if (choice.finish_reason === "length") {
      throw new Error(
        "Nemotron stopped at the token limit before completing JSON.",
      );
    }

    const content = choice.message.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new Error("Nemotron returned empty content.");
    }

    const jsonText = content
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "");
    let animation;
    try {
      animation = JSON.parse(jsonText);
    } catch {
      throw new Error(
        `Nemotron did not return valid JSON. Response:\n${content}`,
      );
    }

    if (
      typeof animation !== "object" ||
      animation === null ||
      Array.isArray(animation)
    ) {
      throw new Error(
        "Nemotron returned JSON, but the root value is not an object.",
      );
    }

    const frameEntries = Object.entries(animation);
    if (
      frameEntries.length === 0 ||
      frameEntries.some(([key, frame]) => !/^frame_\d+$/.test(key))
    ) {
      throw new Error("Nemotron JSON does not contain flat frame_n objects.");
    }

    const outputPath = fileURLToPath(
      new URL(
        "../generated/sliding-window-k3-minimax-m3.1-flash.json",
        import.meta.url,
      ),
    );
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, `${JSON.stringify(animation, null, 2)}\n`);

    const invalidFrame = frameEntries.find(([, frame]) => {
      if (typeof frame !== "object" || frame === null || Array.isArray(frame)) {
        return true;
      }
      const frameActions = Object.keys(frame).filter((key) =>
        supportedActions.includes(key),
      );
      return frameActions.length !== 1 || Object.keys(frame).length !== 1;
    });
    if (invalidFrame) {
      throw new Error(
        `JSON was saved to ${resolve(outputPath)}, but ${invalidFrame[0]} does not contain exactly one nested engine action.`,
      );
    }

    console.log(
      `Model generated valid animation JSON (${frameEntries.length} frames).`,
    );
    console.log(`Saved result to ${resolve(outputPath)}`);
    console.log(JSON.stringify(animation, null, 2));
  } catch (error) {
    console.error(
      "Sliding-window generation test failed:",
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  }
}
