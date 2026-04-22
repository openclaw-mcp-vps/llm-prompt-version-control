import { NextResponse } from "next/server";
import { hasPaidSession } from "@/lib/db/store";
import { ACCESS_COOKIE } from "@/lib/paywall";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json(
      {
        error: "Missing session_id query parameter."
      },
      { status: 400 }
    );
  }

  const isPaid = await hasPaidSession(sessionId);

  if (!isPaid) {
    return NextResponse.json(
      {
        error:
          "Session not found yet. Wait for the webhook to arrive, then reload this page.",
        hint: "Make sure Stripe sends checkout.session.completed events to /api/webhooks/lemonsqueezy"
      },
      { status: 403 }
    );
  }

  const redirectUrl = new URL("/dashboard?access=granted", request.url);
  const response = NextResponse.redirect(redirectUrl);

  response.cookies.set({
    name: ACCESS_COOKIE,
    value: "1",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });

  return response;
}
