import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeroProps {
  locale: string;
}

export function Hero({ locale }: HeroProps) {
  const t = useTranslations("landing.hero");

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[var(--primary)]/5 to-[var(--background)] py-20 md:py-32">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-[var(--foreground)] md:text-5xl lg:text-6xl">
            {t("title")}
          </h1>
          <p className="mb-8 text-lg text-[var(--muted-foreground)] md:text-xl">
            {t("subtitle")}
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="xl" variant="secondary" asChild>
              <Link href={`/${locale}/check`}>
                {t("cta")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="xl" variant="outline" asChild>
              <Link href={`/${locale}/pricing`}>{t("ctaSecondary")}</Link>
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-[var(--muted-foreground)]">
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-[var(--secondary)]" />
              <span>{t("freeToTry")}</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-[var(--secondary)]" />
              <span>{t("noCreditCard")}</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-[var(--secondary)]" />
              <span>{t("instantResults")}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute -top-40 right-0 h-80 w-80 rounded-full bg-[var(--primary)]/10 blur-3xl" />
      <div className="absolute -bottom-40 left-0 h-80 w-80 rounded-full bg-[var(--secondary)]/10 blur-3xl" />
    </section>
  );
}
