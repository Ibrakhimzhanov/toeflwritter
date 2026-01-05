"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { countWords } from "@/lib/utils";
import type { EssayType } from "@/types";

interface EssayFormProps {
  locale: string;
}

export function EssayForm({ locale }: EssayFormProps) {
  const t = useTranslations("check");
  const router = useRouter();

  const [essayText, setEssayText] = useState("");
  const [essayType, setEssayType] = useState<EssayType>("independent");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wordCount = countWords(essayText);

  const getWordCountColor = () => {
    if (wordCount < 150) return "text-[var(--destructive)]";
    if (wordCount < 250) return "text-[var(--accent)]";
    return "text-[var(--secondary)]";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/check-essay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          essayText,
          essayType,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to check essay");
      }

      const data = await response.json();
      // Store result in sessionStorage for the results page
      sessionStorage.setItem(`essay-result-${data.id}`, JSON.stringify(data));
      router.push(`/${locale}/results/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label>{t("essayType")}</Label>
        <Select value={essayType} onValueChange={(v) => setEssayType(v as EssayType)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="integrated">{t("integrated")}</SelectItem>
            <SelectItem value="independent">{t("independent")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Essay</Label>
          <span className={`text-sm ${getWordCountColor()}`}>
            {t("wordCount", { count: wordCount })}
          </span>
        </div>
        <Textarea
          value={essayText}
          onChange={(e) => setEssayText(e.target.value)}
          placeholder={t("placeholder")}
          className="min-h-[300px] resize-y"
          disabled={isLoading}
        />
      </div>

      {error && (
        <div className="rounded-[var(--radius-lg)] bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]">
          {error}
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        variant="secondary"
        className="w-full"
        disabled={isLoading || wordCount < 50}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t("checking")}
          </>
        ) : (
          t("submit")
        )}
      </Button>
    </form>
  );
}
