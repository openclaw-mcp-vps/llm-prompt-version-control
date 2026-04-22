import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DiffViewer } from "@/components/diff-viewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PaywallLock } from "@/components/paywall-lock";
import { buildUnifiedPromptDiff } from "@/lib/diff-utils";
import { getPromptById, getPromptVersions } from "@/lib/db/store";
import { ACCESS_COOKIE, hasAccessCookie } from "@/lib/paywall";

type DiffPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    from?: string;
    to?: string;
  }>;
};

export default async function DiffPage({ params, searchParams }: DiffPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const cookieStore = await cookies();

  if (!hasAccessCookie(cookieStore.get(ACCESS_COOKIE)?.value)) {
    return (
      <PaywallLock
        title="Prompt Diff Locked"
        description="Unlock the product to compare exact prompt changes between versions."
      />
    );
  }

  const prompt = await getPromptById(id);

  if (!prompt) {
    notFound();
  }

  const versions = await getPromptVersions(id);

  if (versions.length < 2) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Need at Least Two Versions</CardTitle>
          <CardDescription>
            Create another prompt version before running a diff comparison.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href={`/prompts/${id}/versions`}>
            <Button>Create a New Version</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const defaultTo = versions[0];
  const defaultFrom = versions[1] ?? versions[0];

  const fromVersion = versions.find((version) => version.id === query.from) ?? defaultFrom;
  const toVersion = versions.find((version) => version.id === query.to) ?? defaultTo;

  const unifiedDiff = buildUnifiedPromptDiff(
    fromVersion.content,
    toVersion.content,
    fromVersion.label,
    toVersion.label
  );

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-1">
        <Link href={`/prompts/${id}`} className="inline-flex items-center text-sm text-[var(--text-muted)] hover:text-[var(--text)]">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to prompt
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{prompt.name} · Diff</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Compare two versions to isolate exactly what instruction edits changed behavior.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Select Versions</CardTitle>
          <CardDescription>Choose a baseline and candidate version for side-by-side diff.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end" method="GET">
            <label className="grid gap-2 text-sm">
              <span className="text-[var(--text-muted)]">From (baseline)</span>
              <select
                name="from"
                defaultValue={fromVersion.id}
                className="h-10 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
              >
                {versions.map((version) => (
                  <option key={version.id} value={version.id}>
                    {version.label} (v{version.versionNumber})
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm">
              <span className="text-[var(--text-muted)]">To (candidate)</span>
              <select
                name="to"
                defaultValue={toVersion.id}
                className="h-10 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
              >
                {versions.map((version) => (
                  <option key={version.id} value={version.id}>
                    {version.label} (v{version.versionNumber})
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit">Update Diff</Button>
          </form>
        </CardContent>
      </Card>

      <DiffViewer
        previousPrompt={fromVersion.content}
        nextPrompt={toVersion.content}
        previousLabel={`${fromVersion.label} (v${fromVersion.versionNumber})`}
        nextLabel={`${toVersion.label} (v${toVersion.versionNumber})`}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Unified Patch</CardTitle>
          <CardDescription>
            Raw patch format for release notes and incident threads.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-md border border-[var(--border)] bg-[var(--surface)] p-3 text-xs [font-family:var(--font-mono)] text-[var(--text-muted)]">
            {unifiedDiff}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
