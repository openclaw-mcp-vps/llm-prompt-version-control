import Link from "next/link";
import { ArrowRight, GitCompare, History, Rocket, ShieldCheck, SplitSquareVertical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const faqItems = [
  {
    question: "What happens when a one-line prompt edit breaks behavior?",
    answer:
      "PromptVC stores every version, highlights exact text diffs, and lets you rollback immediately. You can prove causality by running the same user input against old and new versions across GPT, Claude, and Gemini."
  },
  {
    question: "Can my team tag releases and audit changes later?",
    answer:
      "Yes. Every version includes labels, timestamps, and author metadata. The timeline acts like Git history for system prompts, so deployment reviews are auditable."
  },
  {
    question: "How does billing work?",
    answer:
      "One flat subscription at $19/month per workspace. Checkout is handled by Stripe Payment Links, and access is unlocked with a secure cookie after purchase confirmation."
  },
  {
    question: "Do I need all provider API keys?",
    answer:
      "No. Configure only the providers you use. PromptVC runs tests against available keys and reports clear errors for missing credentials."
  }
];

export default function LandingPage() {
  const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

  return (
    <div className="space-y-14 pb-16">
      <section className="grid gap-8 rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)]/80 p-6 sm:p-10 lg:grid-cols-[1.35fr_1fr] lg:items-center">
        <div className="space-y-5">
          <Badge className="w-fit">Built for AI product teams shipping weekly</Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            Git-style version control for LLM system prompts
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
            Store, diff, rollback, and A/B test Claude, GPT, and Gemini prompts across deployments.
            Stop shipping silent regressions caused by invisible prompt edits.
          </p>

          <div className="flex flex-wrap gap-3">
            <a
              href={paymentLink}
              className={cn(buttonVariants({ size: "lg" }), "font-semibold")}
            >
              Start for $19/month
              <ArrowRight className="ml-2 h-4 w-4" />
            </a>
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}
            >
              View Product Dashboard
            </Link>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Buy button opens Stripe hosted checkout directly. No embedded checkout and no custom URL
            building.
          </p>
        </div>

        <Card className="bg-[linear-gradient(145deg,rgba(34,211,238,0.08),rgba(13,17,23,0.8))]">
          <CardHeader>
            <CardTitle>What teams recover instantly</CardTitle>
            <CardDescription>
              Prompt regressions that used to take days to isolate now take minutes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-[var(--text-muted)]">
            <p>
              "On Tuesday we changed one line in our refund policy prompt. CSAT dropped 11% overnight."
            </p>
            <p>
              With PromptVC the team compared v18 vs v19, saw the exact deletion, re-ran real user
              inputs across providers, and rolled back before the next support shift.
            </p>
            <p className="text-[var(--text)]">No guesswork. No blind revert. Full diff traceability.</p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">The problem every AI team hits</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">No prompt history</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-muted)]">
              Production prompts live in notebooks, Slack, and ad-hoc docs. No canonical version timeline.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Silent regressions</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-muted)]">
              A tiny prompt change can tank quality, but there is no immediate way to identify what changed.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cross-model drift</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-muted)]">
              Prompts behave differently across Claude, GPT, and Gemini, and teams lack side-by-side test
              evidence.
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">How PromptVC solves it</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="h-4 w-4 text-[var(--primary)]" />
                Version Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-muted)]">
              Save every prompt iteration with version labels and release notes.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <GitCompare className="h-4 w-4 text-[var(--primary)]" />
                Exact Diffs
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-muted)]">
              Compare versions line-by-line to expose risky instruction changes instantly.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <SplitSquareVertical className="h-4 w-4 text-[var(--primary)]" />
                A/B by Provider
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-muted)]">
              Send identical user input to multiple versions across GPT, Claude, and Gemini.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
                Safe Rollbacks
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-muted)]">
              Promote stable versions and revert bad releases without losing audit context.
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="pricing" className="grid gap-6 rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)]/70 p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Simple pricing for shipping teams</h2>
          <p className="text-[var(--text-muted)]">
            One plan includes prompt history, diff tools, rollback workflows, and provider A/B testing.
          </p>
          <p className="text-sm text-[var(--text-muted)]">
            Best fit for AI product squads who deploy prompt updates continuously.
          </p>
        </div>
        <Card className="border-[var(--primary)]/40">
          <CardHeader>
            <CardTitle className="text-3xl">$19/mo</CardTitle>
            <CardDescription>Per workspace • cancel anytime</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-[var(--text-muted)]">
            <ul className="space-y-2">
              <li>Unlimited prompt versions</li>
              <li>Version diff viewer</li>
              <li>Cross-provider test runner</li>
              <li>Webhook unlock flow</li>
            </ul>
            <a href={paymentLink} className={cn(buttonVariants({ size: "lg" }), "w-full")}> 
              <Rocket className="mr-2 h-4 w-4" />
              Buy on Stripe
            </a>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">FAQ</h2>
        <div className="space-y-3">
          {faqItems.map((item) => (
            <Card key={item.question}>
              <CardHeader>
                <CardTitle className="text-base">{item.question}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-[var(--text-muted)]">{item.answer}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
