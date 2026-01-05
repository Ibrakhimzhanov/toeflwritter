"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { ArrowLeft, Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ScoreCircle,
  ScoreBreakdown,
  MistakesList,
  Improvements,
  BlurredOverlay,
} from "@/components/features/results";

interface ResultsPageProps {
  params: { locale: string; id: string };
}

interface EssayResult {
  id: string;
  overallScore: number;
  wordCount: number;
  isDetailedUnlocked: boolean;
  development: { score: number; feedback: string };
  organization: { score: number; feedback: string };
  languageUse: { score: number; feedback: string };
  mechanics: { score: number; feedback: string };
  mistakes: { text: string; correction: string; explanation: string }[];
  improvements: string[];
  strengths: string[];
}

// Demo result for development
const demoResult: EssayResult = {
  id: "demo-1",
  overallScore: 22,
  wordCount: 320,
  isDetailedUnlocked: false, // Set to true to see full results
  development: {
    score: 4,
    feedback:
      "Your essay demonstrates good idea development with relevant examples that support your main points effectively.",
  },
  organization: {
    score: 4,
    feedback:
      "The essay has a clear structure with logical progression of ideas. Transitions between paragraphs are smooth.",
  },
  languageUse: {
    score: 3,
    feedback:
      "Good vocabulary usage with varied sentence structures. Some minor grammatical issues present.",
  },
  mechanics: {
    score: 4,
    feedback:
      "Minor grammatical errors that do not impede understanding. Punctuation is generally correct.",
  },
  mistakes: [
    {
      text: "Their going to the store",
      correction: "They're going to the store",
      explanation:
        "'Their' is possessive, while 'They're' is a contraction of 'they are'.",
    },
    {
      text: "alot of people",
      correction: "a lot of people",
      explanation: "'A lot' is always written as two separate words.",
    },
    {
      text: "The students was happy",
      correction: "The students were happy",
      explanation:
        "Use 'were' with plural subjects like 'students' for subject-verb agreement.",
    },
  ],
  improvements: [
    "Consider adding more specific examples to support your arguments.",
    "Try to vary your sentence structures more for better flow.",
    "Work on smoother transitions between paragraphs.",
    "Expand on your counterargument to strengthen your position.",
  ],
  strengths: [
    "Clear thesis statement in the introduction",
    "Good use of topic sentences in each paragraph",
    "Strong conclusion that summarizes main points",
    "Effective use of transitional phrases",
  ],
};

export default function ResultsPage({ params: { locale, id } }: ResultsPageProps) {
  const t = useTranslations("results");
  const [result, setResult] = useState<EssayResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    // Simulate fetching result from API/localStorage
    const fetchResult = async () => {
      setLoading(true);
      // In production, fetch from API or retrieve from sessionStorage
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Try to get from sessionStorage first
      const stored = sessionStorage.getItem(`essay-result-${id}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        setResult(parsed);
        setShowPaywall(!parsed.isDetailedUnlocked);
      } else {
        // Use demo result for development
        setResult(demoResult);
        setShowPaywall(!demoResult.isDetailedUnlocked);
      }
      setLoading(false);
    };

    fetchResult();
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <Skeleton className="mb-4 h-8 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <Skeleton className="h-64 w-full rounded-[var(--radius-lg)]" />
          </div>
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-48 w-full rounded-[var(--radius-lg)]" />
            <Skeleton className="h-48 w-full rounded-[var(--radius-lg)]" />
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="mb-4 text-2xl font-bold">{t("notFound")}</h1>
        <p className="mb-8 text-[var(--muted-foreground)]">{t("notFoundDescription")}</p>
        <Button asChild>
          <Link href={`/${locale}/check`}>{t("checkAnother")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Paywall overlay for anonymous users */}
      {showPaywall && <BlurredOverlay locale={locale} />}

      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button variant="ghost" size="sm" asChild className="mb-2">
            <Link href={`/${locale}/check`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("backToCheck")}
            </Link>
          </Button>
          <h1 className="text-3xl font-bold">{t("title")}</h1>
          <p className="text-[var(--muted-foreground)]">
            {t("subtitle", { wordCount: result.wordCount })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={showPaywall}>
            <Download className="mr-2 h-4 w-4" />
            {t("downloadPdf")}
          </Button>
          <Button variant="outline" size="sm" disabled={showPaywall}>
            <Share2 className="mr-2 h-4 w-4" />
            {t("share")}
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Score Circle - Always visible */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">{t("overallScore")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <ScoreCircle score={result.overallScore} />
              <div className="mt-4 flex gap-2">
                <Badge variant="outline">TOEFL Writing</Badge>
                <Badge variant="secondary">{result.wordCount} words</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>{t("quickStats")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">{t("wordCount")}</span>
                  <span className="font-medium">{result.wordCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">{t("mistakesFound")}</span>
                  <span className="font-medium">{result.mistakes.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">{t("strengthsIdentified")}</span>
                  <span className="font-medium">{result.strengths.length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Results - Blurred for anonymous */}
        <div className="lg:col-span-2 space-y-6">
          <ScoreBreakdown
            development={result.development}
            organization={result.organization}
            languageUse={result.languageUse}
            mechanics={result.mechanics}
            isBlurred={showPaywall}
          />

          <MistakesList mistakes={result.mistakes} isBlurred={showPaywall} />

          <Improvements
            improvements={result.improvements}
            strengths={result.strengths}
            isBlurred={showPaywall}
          />
        </div>
      </div>

      {/* CTA for anonymous users */}
      {showPaywall && (
        <div className="mt-8 rounded-[var(--radius-lg)] bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] p-8 text-center text-white">
          <h2 className="mb-2 text-2xl font-bold">{t("ctaTitle")}</h2>
          <p className="mb-6 opacity-90">{t("ctaDescription")}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              size="lg"
              variant="secondary"
              className="bg-white text-[var(--primary)] hover:bg-white/90"
              asChild
            >
              <Link href={`/${locale}/signup`}>{t("createAccount")}</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white/10"
              asChild
            >
              <Link href={`/${locale}/pricing`}>{t("viewPricing")}</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
