import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-12-15.clover",
  typescript: true,
});

export const PLANS = {
  weekly: {
    name: "Weekly",
    price: 799, // $7.99 in cents
    interval: "week" as const,
    features: [
      "Unlimited essay checks",
      "Full detailed feedback",
      "Progress tracking",
      "Priority support",
    ],
  },
  yearly: {
    name: "Yearly",
    price: 2999, // $29.99 in cents
    interval: "year" as const,
    features: [
      "Unlimited essay checks",
      "Full detailed feedback",
      "Progress tracking",
      "Priority support",
      "PDF export bonus",
      "Best value - save 85%",
    ],
  },
};

export type PlanType = keyof typeof PLANS;

export async function createCheckoutSession({
  userId,
  email,
  plan,
  successUrl,
  cancelUrl,
}: {
  userId: string;
  email: string;
  plan: PlanType;
  successUrl: string;
  cancelUrl: string;
}) {
  const planDetails = PLANS[plan];

  // Create or get Stripe customer
  const customers = await stripe.customers.list({
    email,
    limit: 1,
  });

  let customerId: string;

  if (customers.data.length > 0) {
    customerId = customers.data[0].id;
  } else {
    const customer = await stripe.customers.create({
      email,
      metadata: {
        supabase_user_id: userId,
      },
    });
    customerId = customer.id;
  }

  // Create checkout session
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `TOEFLWrite ${planDetails.name} Plan`,
            description: planDetails.features.join(", "),
          },
          unit_amount: planDetails.price,
          recurring: {
            interval: planDetails.interval,
          },
        },
        quantity: 1,
      },
    ],
    subscription_data: {
      trial_period_days: 3,
      metadata: {
        supabase_user_id: userId,
        plan,
      },
    },
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      supabase_user_id: userId,
      plan,
    },
  });

  return session;
}

export async function createCustomerPortalSession({
  customerId,
  returnUrl,
}: {
  customerId: string;
  returnUrl: string;
}) {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });

  return session;
}

export async function cancelSubscription(subscriptionId: string) {
  const subscription = await stripe.subscriptions.cancel(subscriptionId);
  return subscription;
}

export async function getSubscription(subscriptionId: string) {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  return subscription;
}
