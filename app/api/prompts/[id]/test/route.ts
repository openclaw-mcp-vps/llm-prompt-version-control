import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  appendPromptTestRun,
  getPromptById,
  getPromptVersions
} from "@/lib/db/store";
import { providerOptions, runProviderPrompt, type ProviderId } from "@/lib/llm-providers";
import { jsonError } from "@/lib/http";
import { requestHasPaidAccess } from "@/lib/paywall";

const requestSchema = z.object({
  input: z.string().min(1).max(10000),
  versionIds: z.array(z.string()).min(1).max(5),
  providers: z.array(z.enum(["openai", "anthropic", "google"])).min(1).max(3)
});

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: NextRequest, { params }: Params) {
  if (!requestHasPaidAccess(request)) {
    return jsonError("Payment required. Complete checkout to unlock API access.", 402);
  }

  const { id } = await params;
  const prompt = await getPromptById(id);

  if (!prompt) {
    return jsonError("Prompt not found.", 404);
  }

  try {
    const payload = requestSchema.parse(await request.json());
    const versions = await getPromptVersions(id);

    const versionMap = new Map(versions.map((version) => [version.id, version]));
    const selectedVersions = payload.versionIds
      .map((versionId) => versionMap.get(versionId))
      .filter((version): version is NonNullable<typeof version> => Boolean(version));

    if (selectedVersions.length !== payload.versionIds.length) {
      return jsonError("One or more selected prompt versions were not found.", 404);
    }

    const jobs = selectedVersions.flatMap((version) =>
      payload.providers.map((provider) => ({ version, provider }))
    );

    const results = await Promise.all(
      jobs.map(async ({ version, provider }) => {
        try {
          const providerResult = await runProviderPrompt({
            provider,
            systemPrompt: version.content,
            userInput: payload.input
          });

          return appendPromptTestRun({
            promptId: id,
            versionId: version.id,
            provider: provider as ProviderId,
            model: providerResult.model,
            input: payload.input,
            output: providerResult.output,
            latencyMs: providerResult.latencyMs,
            error: null
          });
        } catch (error) {
          const fallbackModel =
            providerOptions.find((option) => option.id === provider)?.model ?? "unknown-model";

          return appendPromptTestRun({
            promptId: id,
            versionId: version.id,
            provider: provider as ProviderId,
            model: fallbackModel,
            input: payload.input,
            output: "",
            latencyMs: 0,
            error: error instanceof Error ? error.message : "Unknown provider error"
          });
        }
      })
    );

    return NextResponse.json({ results });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Invalid test payload.", 400);
  }
}
