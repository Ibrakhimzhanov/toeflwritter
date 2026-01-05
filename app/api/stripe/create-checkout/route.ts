import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createCheckoutSession, PlanType } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

const CheckoutSchema = z.object({
  plan: z.enum(["weekly", "yearly"]),
});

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

    const body = await request.json();
    const validationResult = CheckoutSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Invalid plan selected" },
        { status: 400 }
      );
    }

    const { plan } = validationResult.data;

    // Get the origin for redirect URLs
    const origin = request.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL;
    const locale = request.headers.get("accept-language")?.split(",")[0]?.split("-")[0] || "en";

    const session = await createCheckoutSession({
      userId: user.id,
      email: user.email!,
      plan: plan as PlanType,
      successUrl: `${origin}/${locale}/dashboard?success=true`,
      cancelUrl: `${origin}/${locale}/pricing?canceled=true`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
