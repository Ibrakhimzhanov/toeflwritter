"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CheckoutButton } from "./CheckoutButton";

interface Plan {
  key: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  variant: "outline" | "secondary";
  popular: boolean;
  bestValue: boolean;
}

interface PricingCardsProps {
  plans: Plan[];
  locale: string;
  isLoggedIn: boolean;
  popularLabel: string;
  bestValueLabel: string;
}

export function PricingCards({
  plans,
  locale,
  isLoggedIn,
  popularLabel,
  bestValueLabel,
}: PricingCardsProps) {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
      {plans.map((plan) => (
        <Card
          key={plan.key}
          className={cn(
            "relative flex flex-col",
            plan.popular && "border-[var(--primary)] border-2"
          )}
        >
          {plan.popular && (
            <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
              {popularLabel}
            </Badge>
          )}
          {plan.bestValue && (
            <Badge variant="accent" className="absolute -top-3 left-1/2 -translate-x-1/2">
              {bestValueLabel}
            </Badge>
          )}
          <CardHeader className="text-center">
            <CardTitle>{plan.name}</CardTitle>
            <CardDescription>{plan.description}</CardDescription>
            <div className="mt-4">
              <span className="text-4xl font-bold">{plan.price}</span>
              <span className="text-[var(--muted-foreground)]">/{plan.period}</span>
            </div>
          </CardHeader>
          <CardContent className="flex-1">
            <ul className="space-y-3">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="h-5 w-5 flex-shrink-0 text-[var(--secondary)]" />
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            {plan.key === "free" ? (
              <Button variant={plan.variant} className="w-full" asChild>
                <Link href={`/${locale}/signup`}>{plan.cta}</Link>
              </Button>
            ) : (
              <CheckoutButton
                plan={plan.key as "weekly" | "yearly"}
                isLoggedIn={isLoggedIn}
                locale={locale}
                variant={plan.variant}
              >
                {plan.cta}
              </CheckoutButton>
            )}
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
