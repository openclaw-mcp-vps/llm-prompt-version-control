import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import {
  AppStoreSchema,
  CreatePromptInputSchema,
  CreateVersionInputSchema,
  PromptRecord,
  PromptTestRunRecord,
  PromptVersionRecord,
  RunPromptTestInputSchema,
  emptyStore,
  type AppStore,
  type PurchaseRecord
} from "@/lib/db/schema";

const DATA_DIRECTORY = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIRECTORY, "prompt-store.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureStoreFile() {
  await mkdir(DATA_DIRECTORY, { recursive: true });
  try {
    await readFile(STORE_PATH, "utf8");
  } catch {
    await writeFile(STORE_PATH, JSON.stringify(emptyStore, null, 2), "utf8");
  }
}

async function readStore(): Promise<AppStore> {
  await ensureStoreFile();
  const raw = await readFile(STORE_PATH, "utf8");
  const parsed = JSON.parse(raw);
  return AppStoreSchema.parse(parsed);
}

async function writeStore(store: AppStore) {
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

async function mutateStore<T>(mutator: (store: AppStore) => T | Promise<T>): Promise<T> {
  writeQueue = writeQueue.then(async () => {
    const store = await readStore();
    const result = await mutator(store);
    await writeStore(store);
    return result;
  });

  return writeQueue as Promise<T>;
}

export async function listPrompts() {
  const store = await readStore();

  return store.prompts
    .map((prompt) => {
      const currentVersion = store.versions.find((version) => version.id === prompt.currentVersionId) ?? null;
      const totalVersions = store.versions.filter((version) => version.promptId === prompt.id).length;

      return {
        ...prompt,
        currentVersion,
        totalVersions
      };
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getPromptById(promptId: string) {
  const store = await readStore();
  return store.prompts.find((prompt) => prompt.id === promptId) ?? null;
}

export async function getPromptVersions(promptId: string) {
  const store = await readStore();

  return store.versions
    .filter((version) => version.promptId === promptId)
    .sort((a, b) => b.versionNumber - a.versionNumber);
}

export async function getPromptVersionById(promptId: string, versionId: string) {
  const store = await readStore();

  return (
    store.versions.find((version) => version.promptId === promptId && version.id === versionId) ?? null
  );
}

export async function createPrompt(rawInput: unknown) {
  const input = CreatePromptInputSchema.parse(rawInput);

  return mutateStore((store) => {
    const promptId = randomUUID();
    const versionId = randomUUID();
    const now = new Date().toISOString();

    const prompt: PromptRecord = {
      id: promptId,
      name: input.name,
      description: input.description,
      tags: input.tags,
      createdAt: now,
      updatedAt: now,
      currentVersionId: versionId
    };

    const version: PromptVersionRecord = {
      id: versionId,
      promptId,
      versionNumber: 1,
      label: input.initialLabel,
      content: input.initialContent,
      createdAt: now,
      createdBy: input.createdBy ?? null
    };

    store.prompts.push(prompt);
    store.versions.push(version);

    return { prompt, version };
  });
}

export async function createPromptVersion(promptId: string, rawInput: unknown) {
  const input = CreateVersionInputSchema.parse(rawInput);

  return mutateStore((store) => {
    const prompt = store.prompts.find((item) => item.id === promptId);

    if (!prompt) {
      throw new Error("Prompt not found");
    }

    const currentMaxVersionNumber = store.versions
      .filter((version) => version.promptId === promptId)
      .reduce((max, version) => Math.max(max, version.versionNumber), 0);

    const now = new Date().toISOString();
    const version: PromptVersionRecord = {
      id: randomUUID(),
      promptId,
      versionNumber: currentMaxVersionNumber + 1,
      label: input.label,
      content: input.content,
      createdAt: now,
      createdBy: input.createdBy ?? null
    };

    store.versions.push(version);
    prompt.currentVersionId = version.id;
    prompt.updatedAt = now;

    return version;
  });
}

export async function appendPromptTestRun(
  run: Omit<PromptTestRunRecord, "id" | "createdAt">
): Promise<PromptTestRunRecord> {
  RunPromptTestInputSchema.pick({ input: true }).parse({ input: run.input });

  return mutateStore((store) => {
    const nextRun: PromptTestRunRecord = {
      ...run,
      id: randomUUID(),
      createdAt: new Date().toISOString()
    };

    store.testRuns.push(nextRun);
    return nextRun;
  });
}

export async function listPromptTestRuns(promptId: string, limit = 20) {
  const store = await readStore();

  return store.testRuns
    .filter((run) => run.promptId === promptId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function recordPaidSession(session: PurchaseRecord) {
  return mutateStore((store) => {
    const existing = store.purchases.find((purchase) => purchase.sessionId === session.sessionId);

    if (!existing) {
      store.purchases.push(session);
    }

    return existing ?? session;
  });
}

export async function hasPaidSession(sessionId: string) {
  const store = await readStore();
  return store.purchases.some((purchase) => purchase.sessionId === sessionId);
}

export async function seedPromptDataIfEmpty() {
  return mutateStore((store) => {
    if (store.prompts.length > 0) {
      return false;
    }

    const promptId = randomUUID();
    const versionId = randomUUID();
    const now = new Date().toISOString();

    const prompt: PromptRecord = {
      id: promptId,
      name: "Customer Support Deflection Guardrails",
      description:
        "Routes billing questions to templates while escalating account-risk language to a human specialist.",
      tags: ["support", "deflection", "risk"],
      createdAt: now,
      updatedAt: now,
      currentVersionId: versionId
    };

    const version: PromptVersionRecord = {
      id: versionId,
      promptId,
      versionNumber: 1,
      label: "v1-production",
      content:
        "You are a customer support assistant for a SaaS company. Provide concise and accurate answers using the policy text. If the user expresses legal threat, churn risk, or account lockout urgency, reply with a short acknowledgment and escalate to a human specialist. Never invent refunds that are not listed in the policy.",
      createdAt: now,
      createdBy: "system"
    };

    store.prompts.push(prompt);
    store.versions.push(version);

    return true;
  });
}
