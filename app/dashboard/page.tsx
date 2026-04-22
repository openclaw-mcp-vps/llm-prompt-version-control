import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FolderGit2, Lock, PlusCircle, TestTubeDiagonal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createPrompt, listPrompts, seedPromptDataIfEmpty } from "@/lib/db/store";
import { ACCESS_COOKIE, hasAccessCookie } from "@/lib/paywall";
import { cn, formatDate } from "@/lib/utils";

async function createPromptAction(formData: FormData) {
  "use server";

  const cookieStore = await cookies();

  if (!hasAccessCookie(cookieStore.get(ACCESS_COOKIE)?.value)) {
    redirect("/dashboard?error=payment_required");
  }

  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  const created = await createPrompt({
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    tags,
    initialContent: String(formData.get("initialContent") ?? ""),
    initialLabel: String(formData.get("initialLabel") ?? "v1"),
    createdBy: String(formData.get("createdBy") ?? "dashboard")
  });

  redirect(`/prompts/${created.prompt.id}`);
}

function PaywallCard() {
  const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Lock className="h-5 w-5 text-[var(--primary)]" />
          Prompt Workspace Locked
        </CardTitle>
        <CardDescription>
          Complete Stripe checkout to unlock prompt version control and testing features.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-[var(--text-muted)]">
        <p>
          After payment, configure Stripe success redirect to:
          <span className="ml-1 rounded bg-[var(--surface)] px-2 py-1 [font-family:var(--font-mono)] text-[var(--text)]">
            /success?session_id=&#123;CHECKOUT_SESSION_ID&#125;
          </span>
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={paymentLink} className={cn(buttonVariants({ variant: "default" }))}>
            Buy Access ($19/month)
          </a>
          <Link href="/success" className={cn(buttonVariants({ variant: "secondary" }))}>
            I already purchased
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const hasAccess = hasAccessCookie(cookieStore.get(ACCESS_COOKIE)?.value);

  if (!hasAccess) {
    return <PaywallCard />;
  }

  await seedPromptDataIfEmpty();
  const prompts = await listPrompts();

  return (
    <div className="space-y-8 pb-10">
      <section className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <FolderGit2 className="h-5 w-5 text-[var(--primary)]" />
              Prompt Library
            </CardTitle>
            <CardDescription>
              Manage all deployed system prompts with clear version lineage.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[var(--text-muted)]">
              {prompts.length} prompt {prompts.length === 1 ? "project" : "projects"} in this workspace.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <TestTubeDiagonal className="h-5 w-5 text-[var(--primary)]" />
              Test Discipline
            </CardTitle>
            <CardDescription>
              Compare prompt behavior across GPT, Claude, and Gemini before each release.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[var(--text-muted)]">
              Use side-by-side output comparisons to catch subtle regressions before they reach users.
            </p>
          </CardContent>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <PlusCircle className="h-5 w-5 text-[var(--primary)]" />
              Create New Prompt Project
            </CardTitle>
            <CardDescription>
              Start a tracked prompt with an initial production version.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createPromptAction} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm">
                  <span className="text-[var(--text-muted)]">Prompt Name</span>
                  <Input name="name" required defaultValue="Checkout Refund Policy Guardrails" />
                </label>
                <label className="grid gap-2 text-sm">
                  <span className="text-[var(--text-muted)]">Initial Version Label</span>
                  <Input name="initialLabel" defaultValue="v1-production" required />
                </label>
              </div>

              <label className="grid gap-2 text-sm">
                <span className="text-[var(--text-muted)]">Description</span>
                <Textarea
                  name="description"
                  required
                  className="min-h-24"
                  defaultValue="Handles refund-policy questions, keeps tone empathetic, and escalates legal threats to human support."
                />
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm">
                  <span className="text-[var(--text-muted)]">Tags (comma-separated)</span>
                  <Input name="tags" defaultValue="support,policy,refunds" />
                </label>
                <label className="grid gap-2 text-sm">
                  <span className="text-[var(--text-muted)]">Created By</span>
                  <Input name="createdBy" defaultValue="product-team" />
                </label>
              </div>

              <label className="grid gap-2 text-sm">
                <span className="text-[var(--text-muted)]">Initial System Prompt</span>
                <Textarea
                  name="initialContent"
                  className="min-h-48 [font-family:var(--font-mono)]"
                  required
                  defaultValue="You are the checkout policy assistant for a B2B SaaS product. Use only documented policy language. When users request refunds after policy cutoff, acknowledge frustration, cite the relevant policy clause clearly, and offer next-best options. If user threatens legal action, asks for account closure, or includes security concerns, escalate to a human specialist immediately."
                />
              </label>

              <Button type="submit">Create Prompt Project</Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">Existing Prompts</h2>
        <div className="grid gap-4">
          {prompts.map((prompt) => (
            <Card key={prompt.id}>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">
                      <Link href={`/prompts/${prompt.id}`} className="hover:text-[var(--primary)]">
                        {prompt.name}
                      </Link>
                    </CardTitle>
                    <CardDescription className="mt-1 max-w-3xl">{prompt.description}</CardDescription>
                  </div>
                  <Badge variant="outline">{prompt.totalVersions} versions</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-[var(--text-muted)]">
                <div className="flex flex-wrap gap-2">
                  {prompt.tags.map((tag) => (
                    <Badge key={`${prompt.id}-${tag}`}>{tag}</Badge>
                  ))}
                </div>
                <p>Updated {formatDate(prompt.updatedAt)}</p>
                <div className="flex flex-wrap gap-3">
                  <Link href={`/prompts/${prompt.id}`}>
                    <Button variant="secondary" size="sm">
                      Open
                    </Button>
                  </Link>
                  <Link href={`/prompts/${prompt.id}/diff`}>
                    <Button variant="ghost" size="sm">
                      Diff
                    </Button>
                  </Link>
                  <Link href={`/prompts/${prompt.id}/test`}>
                    <Button variant="ghost" size="sm">
                      Test
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
