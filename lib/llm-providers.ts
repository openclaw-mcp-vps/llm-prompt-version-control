import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";

export const providerOptions = [
  {
    id: "openai",
    label: "OpenAI (GPT)",
    model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini"
  },
  {
    id: "anthropic",
    label: "Anthropic (Claude)",
    model: process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-latest"
  },
  {
    id: "google",
    label: "Google (Gemini)",
    model: process.env.GOOGLE_MODEL ?? "gemini-1.5-pro"
  }
] as const;

export type ProviderId = (typeof providerOptions)[number]["id"];

export type ProviderRunInput = {
  provider: ProviderId;
  systemPrompt: string;
  userInput: string;
  maxTokens?: number;
  temperature?: number;
};

export type ProviderRunResult = {
  output: string;
  latencyMs: number;
  model: string;
};

function assertApiKey(key: string | undefined, providerLabel: string) {
  if (!key) {
    throw new Error(
      `${providerLabel} API key is not configured. Add it to your environment variables before running tests.`
    );
  }

  return key;
}

async function runOpenAI(input: ProviderRunInput): Promise<ProviderRunResult> {
  const apiKey = assertApiKey(process.env.OPENAI_API_KEY, "OpenAI");
  const model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";
  const client = new OpenAI({ apiKey });

  const startedAt = Date.now();
  const completion = await client.chat.completions.create({
    model,
    temperature: input.temperature ?? 0.2,
    max_completion_tokens: input.maxTokens ?? 900,
    messages: [
      {
        role: "system",
        content: input.systemPrompt
      },
      {
        role: "user",
        content: input.userInput
      }
    ]
  });

  const output = completion.choices[0]?.message?.content?.trim() ?? "";

  return {
    output,
    latencyMs: Date.now() - startedAt,
    model
  };
}

async function runAnthropic(input: ProviderRunInput): Promise<ProviderRunResult> {
  const apiKey = assertApiKey(process.env.ANTHROPIC_API_KEY, "Anthropic");
  const model = process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-latest";
  const client = new Anthropic({ apiKey });

  const startedAt = Date.now();
  const response = await client.messages.create({
    model,
    temperature: input.temperature ?? 0.2,
    max_tokens: input.maxTokens ?? 900,
    system: input.systemPrompt,
    messages: [
      {
        role: "user",
        content: input.userInput
      }
    ]
  });

  const output = response.content
    .map((block) => {
      if (block.type === "text") {
        return block.text;
      }

      return "";
    })
    .join("\n")
    .trim();

  return {
    output,
    latencyMs: Date.now() - startedAt,
    model
  };
}

async function runGoogle(input: ProviderRunInput): Promise<ProviderRunResult> {
  const apiKey = assertApiKey(process.env.GOOGLE_API_KEY, "Google AI");
  const model = process.env.GOOGLE_MODEL ?? "gemini-1.5-pro";
  const client = new GoogleGenerativeAI(apiKey);
  const geminiModel = client.getGenerativeModel({ model });

  const startedAt = Date.now();
  const result = await geminiModel.generateContent({
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `System prompt:\n${input.systemPrompt}\n\nUser input:\n${input.userInput}`
          }
        ]
      }
    ],
    generationConfig: {
      maxOutputTokens: input.maxTokens ?? 900,
      temperature: input.temperature ?? 0.2
    }
  });

  const output = result.response.text().trim();

  return {
    output,
    latencyMs: Date.now() - startedAt,
    model
  };
}

export async function runProviderPrompt(input: ProviderRunInput): Promise<ProviderRunResult> {
  if (input.provider === "openai") {
    return runOpenAI(input);
  }

  if (input.provider === "anthropic") {
    return runAnthropic(input);
  }

  return runGoogle(input);
}
