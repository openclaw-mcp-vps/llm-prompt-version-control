import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, FileClock, GitCompare, TestTubeDiagonal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PaywallLock } from "@/components/paywall-lock";
import { getPromptById, getPromptVersions, listPromptTestRuns } from "@/lib/db/store";
import { ACCESS_COOKIE, hasAccessCookie } from "@/lib/paywall";
import { formatDate, truncate } from "@/lib/utils";

type PromptPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PromptPage({ params }: PromptPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();

  if (!hasAccessCookie(cookieStore.get(ACCESS_COOKIE)?.value)) {
    return (
      <PaywallLock
        title="Prompt Details Locked"
        description="Complete checkout to inspect prompt versions, diff history, and provider tests."
      />
    );
  }

  const prompt = await getPromptById(id);

  if (!prompt) {
    notFound();
  }

  const versions = await getPromptVersions(id);
  const currentVersion = versions.find((version) => version.id === prompt.currentVersionId) ?? versions[0] ?? null;
  const latestRuns = await listPromptTestRuns(id, 6);

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link href="/dashboard" className="inline-flex items-center text-sm text-[var(--text-muted)] hover:text-[var(--text)]">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to dashboard
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{prompt.name}</h1>
          <p className="max-w-3xl text-sm text-[var(--text-muted)]">{prompt.description}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/prompts/${id}/versions`}>
            <Button variant="secondary" size="sm">
              <FileClock className="mr-2 h-4 w-4" />
              Versions
            </Button>
          </Link>
          <Link href={`/prompts/${id}/diff`}>
            <Button variant="ghost" size="sm">
              <GitCompare className="mr-2 h-4 w-4" />
              Diff
            </Button>
          </Link>
          <Link href={`/prompts/${id}/test`}>
            <Button variant="ghost" size="sm">
              <TestTubeDiagonal className="mr-2 h-4 w-4" />
              Test
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {prompt.tags.map((tag) => (
          <Badge key={`${prompt.id}-${tag}`}>{tag}</Badge>
        ))}
      </div>

      <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              Current Version: {currentVersion?.label ?? "No versions yet"}
            </CardTitle>
            <CardDescription>
              {currentVersion
                ? `Version #${currentVersion.versionNumber} • Saved ${formatDate(currentVersion.createdAt)}`
                : "Create your first version to begin diffing and testing."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {currentVersion ? (
              <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap rounded-md border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-relaxed [font-family:var(--font-mono)]">
                {currentVersion.content}
              </pre>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">No prompt content available.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Recent Test Runs</CardTitle>
            <CardDescription>Latest A/B outputs for this prompt project.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {latestRuns.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No test runs yet. Run one from the test page.</p>
            ) : (
              latestRuns.map((run) => (
                <div
                  key={run.id}
                  className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-3 text-sm"
                >
                  <p className="font-medium text-[var(--text)]">
                    {run.provider.toUpperCase()} • {run.model}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{formatDate(run.createdAt)}</p>
                  <p className="mt-2 text-[var(--text-muted)]">{truncate(run.error ?? run.output, 160)}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
