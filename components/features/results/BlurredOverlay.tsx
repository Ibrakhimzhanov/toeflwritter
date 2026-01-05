"use client";

import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

interface BlurredOverlayProps {
  locale: string;
}

export function BlurredOverlay({ locale }: BlurredOverlayProps) {
  const t = useTranslations("results.unlock");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="mx-4 max-w-md rounded-[var(--radius-lg)] bg-[var(--background)] p-8 text-center shadow-2xl">
        <div className="mb-4 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary)]/10">
            <Lock className="h-8 w-8 text-[var(--primary)]" />
          </div>
        </div>
        <h2 className="mb-2 text-2xl font-bold">{t("title")}</h2>
        <p className="mb-6 text-[var(--muted-foreground)]">{t("description")}</p>
        <div className="space-y-3">
          <Button asChild className="w-full">
            <Link href={`/${locale}/signup`}>{t("cta")}</Link>
          </Button>
          <Button variant="outline" asChild className="w-full">
            <Link href={`/${locale}/pricing`}>{t("viewPricing")}</Link>
          </Button>
          <p className="text-xs text-[var(--muted-foreground)]">
            {t("hasAccount")}{" "}
            <Link
              href={`/${locale}/login`}
              className="text-[var(--primary)] hover:underline"
            >
              {t("login")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
