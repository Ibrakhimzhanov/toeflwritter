import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createClient } from "@supabase/supabase-js";

// Use service role key for webhook (bypass RLS)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing signature" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentFailed(invoice);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.supabase_user_id;
  const plan = session.metadata?.plan as "weekly" | "yearly";

  if (!userId || !plan) {
    console.error("Missing metadata in checkout session");
    return;
  }

  // Get subscription details
  const subscriptionResponse = await stripe.subscriptions.retrieve(
    session.subscription as string
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const subscription = subscriptionResponse as any;

  // Calculate subscription end date
  const subscriptionEndsAt = new Date(subscription.current_period_end * 1000);

  // Update user profile
  await supabaseAdmin
    .from("profiles")
    .update({
      subscription_tier: plan,
      subscription_ends_at: subscriptionEndsAt.toISOString(),
      checks_remaining: -1, // -1 = unlimited
    })
    .eq("id", userId);

  // Record payment
  await supabaseAdmin.from("payments").insert({
    user_id: userId,
    stripe_payment_id: session.payment_intent as string,
    stripe_subscription_id: session.subscription as string,
    stripe_customer_id: session.customer as string,
    amount: session.amount_total || 0,
    currency: session.currency || "usd",
    plan,
    status: "completed",
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionUpdated(subscription: any) {
  const userId = subscription.metadata?.supabase_user_id;

  if (!userId) {
    // Try to find user by customer ID
    const customer = await stripe.customers.retrieve(
      subscription.customer as string
    );

    if ("metadata" in customer && customer.metadata?.supabase_user_id) {
      await updateSubscription(
        customer.metadata.supabase_user_id,
        subscription
      );
    }
    return;
  }

  await updateSubscription(userId, subscription);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function updateSubscription(userId: string, subscription: any) {
  const subscriptionEndsAt = new Date(subscription.current_period_end * 1000);
  const plan = subscription.metadata?.plan as "weekly" | "yearly" | undefined;

  const updateData: Record<string, unknown> = {
    subscription_ends_at: subscriptionEndsAt.toISOString(),
  };

  if (subscription.status === "active") {
    if (plan) {
      updateData.subscription_tier = plan;
    }
    updateData.checks_remaining = -1; // unlimited
  } else if (
    subscription.status === "canceled" ||
    subscription.status === "unpaid"
  ) {
    updateData.subscription_tier = "free";
    updateData.checks_remaining = 3;
  }

  await supabaseAdmin.from("profiles").update(updateData).eq("id", userId);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionDeleted(subscription: any) {
  const userId = subscription.metadata?.supabase_user_id;

  if (!userId) {
    const customer = await stripe.customers.retrieve(
      subscription.customer as string
    );

    if ("metadata" in customer && customer.metadata?.supabase_user_id) {
      await revertToFree(customer.metadata.supabase_user_id);
    }
    return;
  }

  await revertToFree(userId);
}

async function revertToFree(userId: string) {
  await supabaseAdmin
    .from("profiles")
    .update({
      subscription_tier: "free",
      subscription_ends_at: null,
      checks_remaining: 3,
    })
    .eq("id", userId);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handlePaymentFailed(invoice: any) {
  // Log payment failure - could send email notification here
  console.log(`Payment failed for invoice: ${invoice.id}`);

  const customerId = invoice.customer as string;
  const customer = await stripe.customers.retrieve(customerId);

  if ("metadata" in customer && customer.metadata?.supabase_user_id) {
    // Record failed payment
    await supabaseAdmin.from("payments").insert({
      user_id: customer.metadata.supabase_user_id,
      stripe_payment_id: invoice.payment_intent as string,
      stripe_customer_id: customerId,
      amount: invoice.amount_due,
      currency: invoice.currency,
      plan: "unknown",
      status: "failed",
    });
  }
}
