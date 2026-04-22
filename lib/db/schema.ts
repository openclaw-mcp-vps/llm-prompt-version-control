import { z } from "zod";

export const PromptSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  tags: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
  currentVersionId: z.string().nullable()
});

export const PromptVersionSchema = z.object({
  id: z.string(),
  promptId: z.string(),
  versionNumber: z.number().int().positive(),
  label: z.string(),
  content: z.string(),
  createdAt: z.string(),
  createdBy: z.string().nullable()
});

export const PromptTestRunSchema = z.object({
  id: z.string(),
  promptId: z.string(),
  versionId: z.string(),
  provider: z.enum(["openai", "anthropic", "google"]),
  model: z.string(),
  input: z.string(),
  output: z.string(),
  latencyMs: z.number().nonnegative(),
  error: z.string().nullable(),
  createdAt: z.string()
});

export const PurchaseRecordSchema = z.object({
  sessionId: z.string(),
  customerEmail: z.string().nullable(),
  purchasedAt: z.string(),
  source: z.enum(["stripe", "lemonsqueezy"])
});

export const AppStoreSchema = z.object({
  prompts: z.array(PromptSchema),
  versions: z.array(PromptVersionSchema),
  testRuns: z.array(PromptTestRunSchema),
  purchases: z.array(PurchaseRecordSchema)
});

export type PromptRecord = z.infer<typeof PromptSchema>;
export type PromptVersionRecord = z.infer<typeof PromptVersionSchema>;
export type PromptTestRunRecord = z.infer<typeof PromptTestRunSchema>;
export type PurchaseRecord = z.infer<typeof PurchaseRecordSchema>;
export type AppStore = z.infer<typeof AppStoreSchema>;

export const CreatePromptInputSchema = z.object({
  name: z.string().min(3).max(120),
  description: z.string().min(10).max(400),
  tags: z.array(z.string().trim().min(1)).max(8).default([]),
  initialContent: z.string().min(20),
  initialLabel: z.string().min(1).max(50).default("v1"),
  createdBy: z.string().max(120).optional()
});

export const CreateVersionInputSchema = z.object({
  label: z.string().min(1).max(50),
  content: z.string().min(20),
  createdBy: z.string().max(120).optional()
});

export const RunPromptTestInputSchema = z.object({
  input: z.string().min(1).max(10000),
  versionIds: z.array(z.string()).min(1).max(5),
  providers: z.array(z.enum(["openai", "anthropic", "google"])).min(1).max(3)
});

export const emptyStore: AppStore = {
  prompts: [],
  versions: [],
  testRuns: [],
  purchases: []
};
