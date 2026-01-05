import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { FileText, TrendingUp, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { ManageSubscriptionButton } from "@/components/features/pricing/ManageSubscriptionButton";

interface DashboardPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: DashboardPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard" });

  return {
    title: t("title") + " | TOEFLWrite",
  };
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard" });
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  // Get profile data
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user?.id)
    .single();
    
  // Get essay history
  const { data: essays } = await supabase
    .from("essays")
    .select("*")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const history = essays || [];
  const totalChecks = history.length;
  const averageScore = totalChecks > 0 
    ? Math.round(history.reduce((sum, e) => sum + e.overall_score, 0) / totalChecks)
    : 0;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold">{t("title")}</h1>
          <p className="text-[var(--muted-foreground)]">
            {t("welcome", { name: profile?.full_name || user?.email || "User" })}
          </p>
        </div>
        {profile?.subscription_tier !== "free" && (
          <ManageSubscriptionButton />
        )}
      </div>

      {/* Stats Grid */}
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("stats.checksRemaining")}</CardTitle>
            <Clock className="h-4 w-4 text-[var(--muted-foreground)]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {profile?.subscription_tier === "free"
                ? profile?.checks_remaining || 0
                : t("stats.unlimited")}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("stats.totalChecks")}</CardTitle>
            <FileText className="h-4 w-4 text-[var(--muted-foreground)]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalChecks}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("stats.averageScore")}</CardTitle>
            <TrendingUp className="h-4 w-4 text-[var(--muted-foreground)]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageScore}/30</div>
          </CardContent>
        </Card>
      </div>

      {/* Essay History */}
      <Card>
        <CardHeader>
          <CardTitle>{t("history.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[var(--muted-foreground)] mb-4">{t("history.empty")}</p>
              <Button asChild>
                <Link href={"/" + locale + "/check"}>{t("history.checkNow")}</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((essay) => (
                <div
                  key={essay.id}
                  className="flex items-center justify-between rounded-[var(--radius-lg)] border border-[var(--border)] p-4"
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-sm text-[var(--muted-foreground)]">
                        {new Date(essay.created_at).toLocaleDateString()}
                      </p>
                      <Badge variant="outline" className="mt-1">
                        {essay.essay_type}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-semibold">{essay.overall_score}/30</span>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={"/" + locale + "/results/" + essay.id}>{t("history.view")}</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
