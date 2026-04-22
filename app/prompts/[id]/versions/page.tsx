import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3 } from "lucide-react";
import { PromptEditor } from "@/components/prompt-editor";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PaywallLock } from "@/components/paywall-lock";
import { getPromptById, getPromptVersions } from "@/lib/db/store";
import { ACCESS_COOKIE, hasAccessCookie } from "@/lib/paywall";
import { formatDate } from "@/lib/utils";

type VersionsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function VersionsPage({ params }: VersionsPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();

  if (!hasAccessCookie(cookieStore.get(ACCESS_COOKIE)?.value)) {
    return (
      <PaywallLock
        title="Prompt Version History Locked"
        description="Purchase access to create, tag, and audit prompt versions across releases."
      />
    );
  }

  const prompt = await getPromptById(id);

  if (!prompt) {
    notFound();
  }

  const versions = await getPromptVersions(id);
  const latestVersion = versions[0];
  const nextVersionLabel = `v${(latestVersion?.versionNumber ?? 0) + 1}`;

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-1">
        <Link href={`/prompts/${id}`} className="inline-flex items-center text-sm text-[var(--text-muted)] hover:text-[var(--text)]">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to prompt
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{prompt.name} · Versions</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Track every system prompt edit, keep release tags, and preserve rollback confidence.
        </p>
      </div>

      <PromptEditor
        promptId={id}
        defaultLabel={nextVersionLabel}
        defaultContent={latestVersion?.content ?? ""}
      />

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Version Timeline</h2>
        <div className="space-y-3">
          {versions.map((version) => (
            <Card key={version.id}>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">
                      {version.label} <span className="text-[var(--text-muted)]">(v{version.versionNumber})</span>
                    </CardTitle>
                    <CardDescription className="mt-1 flex items-center gap-2">
                      <Clock3 className="h-3.5 w-3.5" />
                      {formatDate(version.createdAt)}
                    </CardDescription>
                  </div>
                  <Badge variant={version.id === prompt.currentVersionId ? "success" : "outline"}>
                    {version.id === prompt.currentVersionId ? "Current" : "Historical"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-md border border-[var(--border)] bg-[var(--surface)] p-3 text-xs [font-family:var(--font-mono)] text-[var(--text-muted)]">
                  {version.content}
                </pre>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
