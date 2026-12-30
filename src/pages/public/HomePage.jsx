// Assemble the public landing page from reusable sections.

import { useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import Hero from "../../components/landing/Hero";
import LandingSections, { LandingFooter } from "../../components/landing/LandingSections";
import { useLocale } from "../../i18n/locale";
import { landingMessages } from "../../i18n/landingMessages";

const DashboardPreview = lazy(() => import("../../components/landing/DashboardPreview"));

// Navbar remains in PublicLayout. Keep the existing router and LocaleProvider.
export default function HomePage() {
  const { hash, key } = useLocation();
  // Router links can arrive from another public page or revisit the same section.
  useEffect(() => {
    if (!hash || hash === "#home") {
      window.scrollTo(0, 0);
      return;
    }
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const frame = requestAnimationFrame(() =>
      target.scrollIntoView({
        behavior:
          hash && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "smooth"
            : "instant",
      }),
    );
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);
  const { language } = useLocale();
  const text = landingMessages[language] ?? landingMessages.en;
  return (
    <>
      <Hero>
        <Suspense
          fallback={
            <div
              role="status"
              className="min-h-[36rem] max-md:min-h-[64rem] rounded-2xl border border-slate-200 bg-white p-5"
            >
              <span className="sr-only">{text.dashboard}</span>
              <div
                aria-hidden="true"
                className="grid gap-4 sm:grid-cols-2 motion-safe:animate-pulse"
              >
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-28 rounded-xl bg-slate-100" />
                ))}
              </div>
            </div>
          }
        >
          <DashboardPreview />
        </Suspense>
      </Hero>
      <LandingSections />
      <LandingFooter />
    </>
  );
}
