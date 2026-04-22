"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type PromptEditorProps = {
  promptId: string;
  defaultLabel: string;
  defaultContent: string;
};

export function PromptEditor({ promptId, defaultLabel, defaultContent }: PromptEditorProps) {
  const router = useRouter();
  const [label, setLabel] = useState(defaultLabel);
  const [content, setContent] = useState(defaultContent);
  const [createdBy, setCreatedBy] = useState("release-bot");
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/prompts/${promptId}/versions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          label,
          content,
          createdBy
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to save prompt version.");
      }

      setStatusMessage(`Saved ${payload.version.label} as version #${payload.version.versionNumber}.`);
      setLabel(`v${payload.version.versionNumber + 1}`);
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unknown error while saving version.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Sparkles className="h-4 w-4 text-[var(--primary)]" />
          Ship a New Prompt Version
        </CardTitle>
        <CardDescription>
          Capture every system prompt edit with a label so you can diff and roll back in seconds.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm">
              <span className="text-[var(--text-muted)]">Version Label</span>
              <Input value={label} onChange={(event) => setLabel(event.target.value)} required />
            </label>
            <label className="grid gap-2 text-sm">
              <span className="text-[var(--text-muted)]">Author</span>
              <Input
                value={createdBy}
                onChange={(event) => setCreatedBy(event.target.value)}
                placeholder="release-bot"
              />
            </label>
          </div>

          <label className="grid gap-2 text-sm">
            <span className="text-[var(--text-muted)]">System Prompt</span>
            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              className="min-h-56 [font-family:var(--font-mono)] text-sm"
              required
            />
          </label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button type="submit" disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? "Saving version..." : "Save Version"}
            </Button>
            <div className="text-sm">
              {statusMessage ? <span className="text-[var(--success)]">{statusMessage}</span> : null}
              {errorMessage ? <span className="text-[var(--danger)]">{errorMessage}</span> : null}
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
