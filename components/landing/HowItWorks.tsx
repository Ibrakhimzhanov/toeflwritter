import { useTranslations } from "next-intl";
import { ClipboardPaste, Brain, Rocket } from "lucide-react";

export function HowItWorks() {
  const t = useTranslations("landing.howItWorks");

  const steps = [
    {
      icon: ClipboardPaste,
      number: "1",
      title: t("step1.title"),
      description: t("step1.description"),
    },
    {
      icon: Brain,
      number: "2",
      title: t("step2.title"),
      description: t("step2.description"),
    },
    {
      icon: Rocket,
      number: "3",
      title: t("step3.title"),
      description: t("step3.description"),
    },
  ];

  return (
    <section className="bg-[var(--muted)]/30 py-20">
      <div className="container mx-auto px-4">
        <h2 className="mb-12 text-center text-3xl font-bold md:text-4xl">
          {t("title")}
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={index} className="relative text-center">
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="absolute left-1/2 top-8 hidden h-0.5 w-full bg-[var(--border)] md:block" />
              )}

              <div className="relative mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary)] text-2xl font-bold text-white">
                {step.number}
              </div>
              <h3 className="mb-2 text-xl font-semibold">{step.title}</h3>
              <p className="text-[var(--muted-foreground)]">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
