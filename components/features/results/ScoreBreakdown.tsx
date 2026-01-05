"use client";

import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ScoreCategory {
  score: number;
  feedback: string;
}

interface ScoreBreakdownProps {
  development: ScoreCategory;
  organization: ScoreCategory;
  languageUse: ScoreCategory;
  mechanics: ScoreCategory;
  isBlurred?: boolean;
}

export function ScoreBreakdown({
  development,
  organization,
  languageUse,
  mechanics,
  isBlurred = false,
}: ScoreBreakdownProps) {
  const categories = [
    { name: "Development", data: development, icon: "💡" },
    { name: "Organization", data: organization, icon: "📊" },
    { name: "Language Use", data: languageUse, icon: "📝" },
    { name: "Mechanics", data: mechanics, icon: "⚙️" },
  ];

  const getProgressColor = (score: number) => {
    if (score >= 4) return "bg-[var(--secondary)]";
    if (score >= 3) return "bg-[var(--accent)]";
    if (score >= 2) return "bg-orange-500";
    return "bg-[var(--destructive)]";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Score Breakdown</CardTitle>
      </CardHeader>
      <CardContent className={isBlurred ? "blur-sm select-none" : ""}>
        <div className="space-y-6">
          {categories.map((category) => (
            <div key={category.name} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span>{category.icon}</span>
                  <span className="font-medium">{category.name}</span>
                </div>
                <span className="font-bold">{category.data.score}/5</span>
              </div>
              <Progress
                value={(category.data.score / 5) * 100}
                className="h-2"
                indicatorClassName={getProgressColor(category.data.score)}
              />
              <p className="text-sm text-[var(--muted-foreground)]">
                {category.data.feedback}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
