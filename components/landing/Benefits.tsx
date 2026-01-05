import { useTranslations } from "next-intl";
import { Zap, MessageSquare, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function Benefits() {
  const t = useTranslations("landing.benefits");

  const benefits = [
    {
      icon: Zap,
      title: t("instant.title"),
      description: t("instant.description"),
    },
    {
      icon: MessageSquare,
      title: t("detailed.title"),
      description: t("detailed.description"),
    },
    {
      icon: TrendingUp,
      title: t("progress.title"),
      description: t("progress.description"),
    },
  ];

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <h2 className="mb-12 text-center text-3xl font-bold md:text-4xl">
          {t("title")}
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {benefits.map((benefit, index) => (
            <Card key={index} className="border-0 bg-[var(--muted)]/50">
              <CardContent className="pt-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--primary)]">
                  <benefit.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">{benefit.title}</h3>
                <p className="text-[var(--muted-foreground)]">{benefit.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
