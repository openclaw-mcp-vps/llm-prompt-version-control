import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type SuccessPageProps = {
  searchParams: Promise<{
    session_id?: string;
  }>;
};

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const query = await searchParams;
  const sessionId = query.session_id;
  const claimUrl = sessionId
    ? `/api/paywall/claim?session_id=${encodeURIComponent(sessionId)}`
    : null;

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <CheckCircle2 className="h-6 w-6 text-[var(--success)]" />
            Payment Confirmation
          </CardTitle>
          <CardDescription>
            Use your checkout session to unlock the paid workspace cookie.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-[var(--text-muted)]">
          {sessionId ? (
            <>
              <p>
                Session detected:
                <span className="ml-1 rounded bg-[var(--surface)] px-2 py-1 [font-family:var(--font-mono)] text-[var(--text)]">
                  {sessionId}
                </span>
              </p>
              <p>
                If this session is already recorded by webhook, clicking below sets your access cookie and
                redirects to dashboard.
              </p>
              <a href={claimUrl ?? "#"} className={cn(buttonVariants({ variant: "default" }))}>
                Unlock Dashboard Access
              </a>
            </>
          ) : (
            <>
              <p>
                No `session_id` found. Configure Stripe success URL with:
                <span className="ml-1 rounded bg-[var(--surface)] px-2 py-1 [font-family:var(--font-mono)] text-[var(--text)]">
                  ?session_id=&#123;CHECKOUT_SESSION_ID&#125;
                </span>
              </p>
              <Link href="/dashboard" className={cn(buttonVariants({ variant: "secondary" }))}>
                Back to Dashboard
              </Link>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
