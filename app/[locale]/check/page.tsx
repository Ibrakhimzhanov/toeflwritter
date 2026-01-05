import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { EssayForm } from "@/components/features/essay/EssayForm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface CheckPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: CheckPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "check" });

  return {
    title: t("title") + " | TOEFLWrite",
    description: t("subtitle"),
  };
}

export default async function CheckPage({ params }: CheckPageProps) {
  const { locale } = await params;
  const t = useTranslations("check");

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{t("title")}</CardTitle>
            <CardDescription>{t("subtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <EssayForm locale={locale} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
