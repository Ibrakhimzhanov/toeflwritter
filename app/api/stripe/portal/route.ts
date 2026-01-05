import { NextRequest, NextResponse } from "next/server";
import { stripe, createCustomerPortalSession } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    // Find Stripe customer by email
    const customers = await stripe.customers.list({
      email: user.email!,
      limit: 1,
    });

    if (customers.data.length === 0) {
      return NextResponse.json(
        { error: "No subscription found" },
        { status: 404 }
      );
    }

    const customerId = customers.data[0].id;
    const origin = request.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL;
    const locale = request.headers.get("accept-language")?.split(",")[0]?.split("-")[0] || "en";

    const session = await createCustomerPortalSession({
      customerId,
      returnUrl: `${origin}/${locale}/dashboard`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Portal error:", error);
    return NextResponse.json(
      { error: "Failed to create portal session" },
      { status: 500 }
    );
  }
}
