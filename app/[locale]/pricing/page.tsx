import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { PricingCards } from "@/components/features/pricing/PricingCards";

interface PricingPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PricingPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pricing" });

  return {
    title: `${t("title")} | TOEFLWrite`,
    description: t("subtitle"),
  };
}

export default async function PricingPage({ params }: PricingPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pricing" });
  
  // Get user session
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isLoggedIn = !!user;

  const plans = [
    {
      key: "free",
      name: t("free.name"),
      price: t("free.price"),
      period: t("free.period"),
      description: t("free.description"),
      features: t.raw("free.features") as string[],
      cta: t("free.cta"),
      variant: "outline" as const,
      popular: false,
      bestValue: false,
    },
    {
      key: "weekly",
      name: t("weekly.name"),
      price: t("weekly.price"),
      period: t("weekly.period"),
      description: t("weekly.description"),
      features: t.raw("weekly.features") as string[],
      cta: t("weekly.cta"),
      variant: "secondary" as const,
      popular: true,
      bestValue: false,
    },
    {
      key: "yearly",
      name: t("yearly.name"),
      price: t("yearly.price"),
      period: t("yearly.period"),
      description: t("yearly.description"),
      features: t.raw("yearly.features") as string[],
      cta: t("yearly.cta"),
      variant: "secondary" as const,
      popular: false,
      bestValue: true,
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center">
        <h1 className="mb-4 text-3xl font-bold md:text-4xl">{t("title")}</h1>
        <p className="mb-12 text-lg text-[var(--muted-foreground)]">{t("subtitle")}</p>
      </div>

      <PricingCards
        plans={plans}
        locale={locale}
        isLoggedIn={isLoggedIn}
        popularLabel={t("weekly.popular")}
        bestValueLabel={t("yearly.bestValue")}
      />

      <div className="mt-8 text-center">
        <p className="text-sm text-[var(--muted-foreground)]">{t("trial")}</p>
        <p className="text-sm text-[var(--muted-foreground)]">{t("guarantee")}</p>
      </div>
    </div>
  );
}
