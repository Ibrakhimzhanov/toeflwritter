import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function formatScore(score: number): string {
  return score.toString();
}

export function getScoreColor(score: number): string {
  if (score <= 15) return "text-destructive";
  if (score <= 22) return "text-accent";
  return "text-secondary";
}

export function getScoreBgColor(score: number): string {
  if (score <= 15) return "bg-destructive";
  if (score <= 22) return "bg-accent";
  return "bg-secondary";
}

export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
}
