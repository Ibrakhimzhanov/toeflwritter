import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--primary)]">
        <span className="text-lg font-bold text-white">T</span>
      </div>
      {showText && (
        <span className="text-xl font-bold text-[var(--foreground)]">
          TOEFL<span className="text-[var(--primary)]">Write</span>
        </span>
      )}
    </Link>
  );
}
