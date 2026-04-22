import Link from "next/link";
import { Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type PaywallLockProps = {
  title: string;
  description: string;
};

export function PaywallLock({ title, description }: PaywallLockProps) {
  const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Lock className="h-5 w-5 text-[var(--primary)]" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <a href={paymentLink} className={cn(buttonVariants({ variant: "default" }))}>
          Buy Access ($19/month)
        </a>
        <Link href="/success" className={cn(buttonVariants({ variant: "secondary" }))}>
          Unlock Existing Purchase
        </Link>
      </CardContent>
    </Card>
  );
}
