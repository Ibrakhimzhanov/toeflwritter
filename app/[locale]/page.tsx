import { Hero, Benefits, HowItWorks, FAQ, CTA } from "@/components/landing";

interface LandingPageProps {
  params: Promise<{ locale: string }>;
}

export default async function LandingPage({ params }: LandingPageProps) {
  const { locale } = await params;
  
  return (
    <>
      <Hero locale={locale} />
      <Benefits />
      <HowItWorks />
      <FAQ />
      <CTA locale={locale} />
    </>
  );
}
