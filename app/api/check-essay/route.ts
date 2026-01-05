import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { evaluateEssay } from "@/lib/openai";
import { rateLimit, getClientIdentifier, rateLimitConfigs } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";
import type { EssayType } from "@/types";

// Request validation schema
const CheckEssaySchema = z.object({
  essayText: z
    .string()
    .min(50, "Essay must be at least 50 characters")
    .max(10000, "Essay must be less than 10000 characters"),
  essayType: z.enum(["integrated", "independent"]),
  topicId: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientId = getClientIdentifier(request);
    const rateLimitResult = rateLimit(clientId, rateLimitConfigs.essayCheck);

    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          error: "Too many requests. Please try again later.",
          retryAfter: Math.ceil(rateLimitResult.resetIn / 1000),
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil(rateLimitResult.resetIn / 1000)),
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }

    const body = await request.json();

    // Validate input with Zod
    const validationResult = CheckEssaySchema.safeParse(body);

    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((e) => e.message);
      return NextResponse.json(
        { error: errors.join(", ") },
        { status: 400 }
      );
    }

    const { essayText, essayType, topicId } = validationResult.data;

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API is not configured" },
        { status: 503 }
      );
    }

    // Get current user (if authenticated)
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Check user limits for free tier
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("subscription_tier, checks_remaining")
        .eq("id", user.id)
        .single();

      if (profile?.subscription_tier === "free" && profile.checks_remaining <= 0) {
        return NextResponse.json(
          { error: "You have used all your free checks. Please upgrade to continue." },
          { status: 403 }
        );
      }
    }

    // Count words
    const wordCount = essayText
      .trim()
      .split(/\s+/)
      .filter((w: string) => w.length > 0).length;

    // Evaluate essay with OpenAI
    const evaluation = await evaluateEssay(essayText, essayType as EssayType);

    // Calculate individual scores for database
    const developmentScore = evaluation.development.score;
    const organizationScore = evaluation.organization.score;
    const languageScore = evaluation.languageUse.score;
    const mechanicsScore = evaluation.mechanics.score;

    // Save to database
    const { data: essay, error: dbError } = await supabase
      .from("essays")
      .insert({
        user_id: user?.id || null,
        essay_type: essayType,
        topic_id: topicId || null,
        essay_text: essayText,
        word_count: wordCount,
        overall_score: evaluation.overallScore,
        development_score: developmentScore,
        organization_score: organizationScore,
        language_score: languageScore,
        mechanics_score: mechanicsScore,
        feedback: {
          development: evaluation.development,
          organization: evaluation.organization,
          languageUse: evaluation.languageUse,
          mechanics: evaluation.mechanics,
          mistakes: evaluation.mistakes,
          improvements: evaluation.improvements,
          strengths: evaluation.strengths,
        },
        is_detailed_unlocked: !!user,
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database error:", dbError);
      // Continue without saving - still return results
    }

    // Decrement checks for free tier users
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("subscription_tier, checks_remaining")
        .eq("id", user.id)
        .single();

      if (profile?.subscription_tier === "free" && profile.checks_remaining > 0) {
        await supabase
          .from("profiles")
          .update({ checks_remaining: profile.checks_remaining - 1 })
          .eq("id", user.id);
      }
    }

    // Return response
    const response = {
      id: essay?.id || crypto.randomUUID(),
      overallScore: evaluation.overallScore,
      wordCount,
      isDetailedUnlocked: !!user,
      development: evaluation.development,
      organization: evaluation.organization,
      languageUse: evaluation.languageUse,
      mechanics: evaluation.mechanics,
      mistakes: evaluation.mistakes,
      improvements: evaluation.improvements,
      strengths: evaluation.strengths,
    };

    return NextResponse.json(response, {
      headers: {
        "X-RateLimit-Remaining": String(rateLimitResult.remaining),
      },
    });
  } catch (error) {
    console.error("Check essay error:", error);

    // Handle specific OpenAI errors
    if (error instanceof Error) {
      if (error.message.includes("API key")) {
        return NextResponse.json(
          { error: "OpenAI API configuration error" },
          { status: 503 }
        );
      }
      if (error.message.includes("rate limit")) {
        return NextResponse.json(
          { error: "Service is busy, please try again later" },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: "Failed to check essay. Please try again." },
      { status: 500 }
    );
  }
}
