import { NextRequest, NextResponse } from "next/server";
import { createPromptVersion, getPromptById, getPromptVersions } from "@/lib/db/store";
import { jsonError, parseJsonOrForm } from "@/lib/http";
import { requestHasPaidAccess } from "@/lib/paywall";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: NextRequest, { params }: Params) {
  if (!requestHasPaidAccess(request)) {
    return jsonError("Payment required. Complete checkout to unlock API access.", 402);
  }

  const { id } = await params;
  const prompt = await getPromptById(id);

  if (!prompt) {
    return jsonError("Prompt not found.", 404);
  }

  const versions = await getPromptVersions(id);
  return NextResponse.json({ prompt, versions });
}

export async function POST(request: NextRequest, { params }: Params) {
  if (!requestHasPaidAccess(request)) {
    return jsonError("Payment required. Complete checkout to unlock API access.", 402);
  }

  const { id } = await params;

  try {
    const payload = await parseJsonOrForm(request);
    const version = await createPromptVersion(id, {
      label: payload.label,
      content: payload.content,
      createdBy: payload.createdBy
    });

    return NextResponse.json({ version }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create version.";
    const status = message === "Prompt not found" ? 404 : 400;
    return jsonError(message, status);
  }
}
