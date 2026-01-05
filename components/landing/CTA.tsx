import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CTAProps {
  locale: string;
}

export function CTA({ locale }: CTAProps) {
  const t = useTranslations("landing.cta");

  return (
    <section className="bg-[var(--primary)] py-20">
      <div className="container mx-auto px-4 text-center">
        <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl">
          {t("title")}
        </h2>
        <p className="mb-8 text-lg text-white/80">
          {t("subtitle")}
        </p>
        <Button
          size="xl"
          variant="secondary"
          asChild
          className="bg-white text-[var(--primary)] hover:bg-gray-100"
        >
          <Link href={`/${locale}/check`}>
            {t("button")}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
