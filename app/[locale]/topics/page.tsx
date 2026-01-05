import { getTranslations } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface TopicsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: TopicsPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "topics" });

  return {
    title: t("title") + " | TOEFLWrite",
    description: t("subtitle"),
  };
}

// Sample topics data - in production, this would come from Supabase
const sampleTopics = [
  {
    id: "1",
    type: "independent",
    difficulty: "medium",
    title: {
      en: "Technology and Education",
      ru: "Технологии и образование",
      uz: "Texnologiya va ta'lim",
      zh: "技术与教育",
      ko: "기술과 교육",
    },
    prompt: {
      en: "Do you agree or disagree with the following statement? Technology has made it easier for people to get a good education. Use specific reasons and examples to support your opinion.",
      ru: "Согласны ли вы с утверждением: Технологии облегчили получение хорошего образования. Используйте конкретные причины и примеры.",
      uz: "Quyidagi fikrga qo'shilasizmi yoki yo'q? Texnologiya yaxshi ta'lim olishni osonlashtirdi.",
      zh: "你是否同意以下陈述？技术使人们更容易获得良好的教育。请用具体的理由和例子来支持你的观点。",
      ko: "다음 진술에 동의하십니까? 기술은 사람들이 좋은 교육을 받는 것을 더 쉽게 만들었습니다.",
    },
  },
  {
    id: "2",
    type: "independent",
    difficulty: "easy",
    title: {
      en: "Working from Home",
      ru: "Работа из дома",
      uz: "Uydan ishlash",
      zh: "在家工作",
      ko: "재택 근무",
    },
    prompt: {
      en: "Do you prefer to work from home or in an office? Why? Use specific examples to support your choice.",
      ru: "Вы предпочитаете работать из дома или в офисе? Почему? Используйте конкретные примеры.",
      uz: "Uydan ishlashni yoki ofisda ishlashni afzal ko'rasizmi? Nima uchun?",
      zh: "你喜欢在家工作还是在办公室工作？为什么？",
      ko: "집에서 일하는 것과 사무실에서 일하는 것 중 어느 것을 선호합니까?",
    },
  },
  {
    id: "3",
    type: "integrated",
    difficulty: "hard",
    title: {
      en: "Environmental Conservation",
      ru: "Охрана окружающей среды",
      uz: "Atrof-muhitni muhofaza qilish",
      zh: "环境保护",
      ko: "환경 보전",
    },
    prompt: {
      en: "Summarize the points made in the lecture, being sure to explain how they challenge the specific theories presented in the reading passage about environmental conservation methods.",
      ru: "Обобщите пункты из лекции, объясняя как они опровергают теории из текста о методах охраны окружающей среды.",
      uz: "Ma'ruzadagi fikrlarni umumlashtiring va atrof-muhitni muhofaza qilish usullari haqidagi matnni qanday rad etishini tushuntiring.",
      zh: "总结讲座中的要点，说明它们如何挑战阅读文章中关于环境保护方法的具体理论。",
      ko: "강의의 요점을 요약하고, 환경 보전 방법에 대한 읽기 지문의 이론에 어떻게 반박하는지 설명하세요.",
    },
  },
];

export default async function TopicsPage({ params }: TopicsPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "topics" });

  const getDifficultyVariant = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "secondary";
      case "medium":
        return "accent";
      case "hard":
        return "destructive";
      default:
        return "default";
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="mb-4 text-3xl font-bold md:text-4xl">{t("title")}</h1>
        <p className="text-lg text-[var(--muted-foreground)]">{t("subtitle")}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sampleTopics.map((topic) => (
          <Card key={topic.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge variant="outline">{topic.type}</Badge>
                <Badge variant={getDifficultyVariant(topic.difficulty) as any}>
                  {t("difficulty." + topic.difficulty)}
                </Badge>
              </div>
              <CardTitle className="text-lg">
                {topic.title[locale as keyof typeof topic.title] || topic.title.en}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 line-clamp-3 text-sm text-[var(--muted-foreground)]">
                {topic.prompt[locale as keyof typeof topic.prompt] || topic.prompt.en}
              </p>
              <Button variant="outline" className="w-full" asChild>
                <Link href={"/" + locale + "/check?topic=" + topic.id}>
                  {t("startWriting")}
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-[var(--muted-foreground)]">
        {t("topicsCount", { count: sampleTopics.length })}
      </p>
    </div>
  );
}
