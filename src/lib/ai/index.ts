import { AIProvider } from "./provider";
import { GeminiProvider } from "./gemini-provider";
import { DemoProvider } from "./demo-provider";

export function getAIProvider(): AIProvider {
  if (process.env.GEMINI_API_KEY) {
    return new GeminiProvider();
  }
  return new DemoProvider();
}

export * from "./provider";
