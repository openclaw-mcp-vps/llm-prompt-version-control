import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TestRunner } from "@/components/test-runner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PaywallLock } from "@/components/paywall-lock";
import { getPromptById, getPromptVersions } from "@/lib/db/store";
import { ACCESS_COOKIE, hasAccessCookie } from "@/lib/paywall";

type TestPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PromptTestPage({ params }: TestPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();

  if (!hasAccessCookie(cookieStore.get(ACCESS_COOKIE)?.value)) {
    return (
      <PaywallLock
        title="Prompt Testing Locked"
        description="Unlock access to run cross-provider prompt output comparisons."
      />
    );
  }

  const prompt = await getPromptById(id);

  if (!prompt) {
    notFound();
  }

  const versions = await getPromptVersions(id);

  if (versions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Versions Available</CardTitle>
          <CardDescription>Create at least one version before running tests.</CardDescription>
        </CardHeader>
        <CardContent>
          <Link href={`/prompts/${id}/versions`} className="text-[var(--primary)] hover:underline">
            Go to version editor
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-1">
        <Link href={`/prompts/${id}`} className="inline-flex items-center text-sm text-[var(--text-muted)] hover:text-[var(--text)]">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to prompt
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{prompt.name} · Test Runner</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Evaluate the same user input across prompt versions and providers before deployment.
        </p>
      </div>

      <TestRunner
        promptId={id}
        versions={versions.map((version) => ({
          id: version.id,
          versionNumber: version.versionNumber,
          label: version.label,
          createdAt: version.createdAt
        }))}
      />
    </div>
  );
}
