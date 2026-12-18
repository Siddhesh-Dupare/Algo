import * as chai from "chai";

import {
  collectCompletionText,
  createGenerateJsonHandler,
} from "../src/controller/generate.controller.js";

const { expect } = chai;

const mockUserCode = `
#include <iostream>
#include <vector>
int main() {
  std::vector<int> nums { 2, 3, 1, 4 };
}
`;

function createResponseMock() {
  return {
    statusCode: 0,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

describe("model output generation", () => {
  it("joins content from streamed completion chunks", async () => {
    async function* completionStream() {
      yield { choices: [{ delta: { content: '{"frame_1":' } }] };
      yield { choices: [{ delta: { content: '{"result":{}}}' } }] };
    }

    const result = await collectCompletionText(completionStream());

    expect(result).to.equal('{"frame_1":{"result":{}}}');
  });

  it("reads content from a non-streaming model response", async () => {
    const result = await collectCompletionText({
      choices: [{ message: { content: '{"frame_1":{}}' } }],
    });

    expect(result).to.equal('{"frame_1":{}}');
  });

  it("returns generated JSON from the model response", async () => {
    let generationRequest;
    const modelClient = {
      chat: {
        completions: {
          create: async (options) => {
            generationRequest = options;
            return {
              choices: [{ message: { content: '{"frame_1":{}}' } }],
            };
          },
        },
      },
    };
    const handler = createGenerateJsonHandler(modelClient);
    const response = createResponseMock();

    await handler({ body: { code: mockUserCode } }, response);

    expect(response.statusCode).to.equal(200);
    expect(response.body.generatedJson).to.equal('{"frame_1":{}}');
    expect(generationRequest.messages[0].content).to.include(
      'The engine supports only these actions: "initialization", "comparison",',
    );
  });
});
