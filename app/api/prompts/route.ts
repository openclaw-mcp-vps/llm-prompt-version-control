import { NextRequest, NextResponse } from "next/server";
import { createPrompt, listPrompts } from "@/lib/db/store";
import { requestHasPaidAccess } from "@/lib/paywall";
import { jsonError, parseJsonOrForm } from "@/lib/http";

function normalizeTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

export async function GET(request: NextRequest) {
  if (!requestHasPaidAccess(request)) {
    return jsonError("Payment required. Complete checkout to unlock API access.", 402);
  }

  const prompts = await listPrompts();
  return NextResponse.json({ prompts });
}

export async function POST(request: NextRequest) {
  if (!requestHasPaidAccess(request)) {
    return jsonError("Payment required. Complete checkout to unlock API access.", 402);
  }

  try {
    const payload = await parseJsonOrForm(request);
    const created = await createPrompt({
      name: payload.name,
      description: payload.description,
      tags: normalizeTags(payload.tags),
      initialContent: payload.initialContent,
      initialLabel: payload.initialLabel ?? "v1",
      createdBy: payload.createdBy
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Failed to create prompt.", 400);
  }
}
