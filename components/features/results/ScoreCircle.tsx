"use client";

import { useEffect, useState } from "react";

interface ScoreCircleProps {
  score: number;
  maxScore?: number;
  size?: number;
  strokeWidth?: number;
}

export function ScoreCircle({
  score,
  maxScore = 30,
  size = 180,
  strokeWidth = 12,
}: ScoreCircleProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = (animatedScore / maxScore) * 100;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getScoreColor = (score: number) => {
    if (score >= 23) return "var(--secondary)"; // Green - High
    if (score >= 16) return "var(--accent)"; // Yellow - Fair
    return "var(--destructive)"; // Red - Low
  };

  const getScoreLabel = (score: number) => {
    if (score >= 23) return "High";
    if (score >= 16) return "Fair";
    
    return "Low";
  };

  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = score / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= score) {
        setAnimatedScore(score);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [score]);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getScoreColor(score)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: "stroke-dashoffset 1.5s ease-out",
          }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span
          className="text-4xl font-bold"
          style={{ color: getScoreColor(score) }}
        >
          {animatedScore}
        </span>
        <span className="text-sm text-[var(--muted-foreground)]">/ {maxScore}</span>
        <span
          className="mt-1 text-sm font-medium"
          style={{ color: getScoreColor(score) }}
        >
          {getScoreLabel(score)}
        </span>
      </div>
    </div>
  );
}
