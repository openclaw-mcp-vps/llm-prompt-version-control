import Stripe from "stripe";
import { NextResponse } from "next/server";
import { recordPaidSession } from "@/lib/db/store";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder");

function getStripeSecret() {
  return process.env.STRIPE_WEBHOOK_SECRET;
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();

  if (signature && getStripeSecret()) {
    try {
      const event = stripe.webhooks.constructEvent(rawBody, signature, getStripeSecret() as string);

      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;

        if (session.id) {
          await recordPaidSession({
            sessionId: session.id,
            customerEmail: session.customer_email,
            purchasedAt: new Date().toISOString(),
            source: "stripe"
          });
        }
      }

      return NextResponse.json({ received: true });
    } catch (error) {
      return NextResponse.json(
        {
          error: error instanceof Error ? error.message : "Invalid Stripe signature."
        },
        { status: 400 }
      );
    }
  }

  // Fallback parser for non-Stripe payloads posted to this endpoint.
  try {
    const payload = JSON.parse(rawBody) as {
      data?: { id?: string; attributes?: { user_email?: string } };
      event_name?: string;
    };

    const sessionId = payload.data?.id;

    if (sessionId) {
      await recordPaidSession({
        sessionId,
        customerEmail: payload.data?.attributes?.user_email ?? null,
        purchasedAt: new Date().toISOString(),
        source: "lemonsqueezy"
      });
    }

    return NextResponse.json({ received: true, mode: "fallback" });
  } catch {
    return NextResponse.json(
      {
        error:
          "Unable to process webhook payload. Configure Stripe signature headers or send valid JSON payload."
      },
      { status: 400 }
    );
  }
}
