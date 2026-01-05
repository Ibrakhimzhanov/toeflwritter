"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, Star } from "lucide-react";

interface ImprovementsProps {
  improvements: string[];
  strengths: string[];
  isBlurred?: boolean;
}

export function Improvements({
  improvements,
  strengths,
  isBlurred = false,
}: ImprovementsProps) {
  return (
    <div className="space-y-4">
      {/* Strengths */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-[var(--accent)]" />
            Strengths
          </CardTitle>
        </CardHeader>
        <CardContent className={isBlurred ? "blur-sm select-none" : ""}>
          {strengths.length === 0 ? (
            <p className="text-[var(--muted-foreground)]">
              Keep practicing to develop your writing strengths.
            </p>
          ) : (
            <ul className="space-y-2">
              {strengths.map((strength, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Improvements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-[var(--primary)]" />
            Areas for Improvement
          </CardTitle>
        </CardHeader>
        <CardContent className={isBlurred ? "blur-sm select-none" : ""}>
          {improvements.length === 0 ? (
            <p className="text-[var(--muted-foreground)]">
              Excellent work! No major areas for improvement identified.
            </p>
          ) : (
            <ul className="space-y-2">
              {improvements.map((improvement, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />
                  <span>{improvement}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
