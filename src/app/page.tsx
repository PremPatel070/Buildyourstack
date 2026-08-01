import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { HomeLanding } from "@/components/HomeLanding";
import { LandingAtmosphere } from "@/components/LandingAtmosphere";

export default function HomePage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden">
      <LandingAtmosphere />
      <div className="relative z-10 flex min-h-dvh flex-1 flex-col">
        <SiteHeader />
        <HomeLanding />
        <SiteFooter />
      </div>
    </div>
  );
}
