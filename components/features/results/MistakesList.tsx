"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle } from "lucide-react";

interface Mistake {
  text: string;
  correction: string;
  explanation: string;
}

interface MistakesListProps {
  mistakes: Mistake[];
  isBlurred?: boolean;
}

export function MistakesList({ mistakes, isBlurred = false }: MistakesListProps) {
  if (mistakes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-[var(--secondary)]" />
            No Mistakes Found
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[var(--muted-foreground)]">
            Great job! No significant grammar or spelling mistakes were detected in your essay.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-[var(--destructive)]" />
          Mistakes Found ({mistakes.length})
        </CardTitle>
      </CardHeader>
      <CardContent className={isBlurred ? "blur-sm select-none" : ""}>
        <div className="space-y-4">
          {mistakes.map((mistake, index) => (
            <div
              key={index}
              className="rounded-[var(--radius-lg)] border border-[var(--border)] p-4"
            >
              <div className="mb-2 flex items-start gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--destructive)] text-xs text-white">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <p className="font-medium">
                    <span className="line-through text-[var(--destructive)]">
                      {mistake.text}
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-[var(--secondary)]">{mistake.correction}</span>
                  </p>
                </div>
              </div>
              <p className="ml-8 text-sm text-[var(--muted-foreground)]">
                {mistake.explanation}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
