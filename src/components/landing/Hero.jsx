// Introduce the shop tools and point visitors to the next action.

import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { landingMessages } from "../../i18n/landingMessages";

export default function Hero({ children, registered = false }) {
  const { language } = useLocale();
  const text = landingMessages[language] ?? landingMessages.en;
  return (
    <section id="home" className="bg-linear-to-b from-brand-50 to-white text-slate-900">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-4xl text-center motion-safe:animate-page-enter">
          <p className="mb-4 text-xs font-semibold tracking-widest text-brand-600 uppercase sm:text-sm devanagari:tracking-normal">
            {text.tagline}
          </p>
          <h1 className="text-[clamp(2.05rem,5.3vw,4.25rem)] font-bold leading-[1.1] tracking-tight text-brand-950 devanagari:leading-snug devanagari:tracking-normal">
            {text.title}
            <span className="mt-2 block text-brand-600">{text.highlight}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {text.description}
          </p>
          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 min-[480px]:flex-row">
            <Link
              to={registered ? "/dashboard" : "/sign-up"}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-[#F5B82E] px-6 py-3 font-semibold text-slate-950 hover:bg-[#E5A517] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              {registered ? text.dashboard : text.start}
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
            {children && (
              <a
                href="#dashboard-preview"
                className="inline-flex min-h-12 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-6 py-3 font-semibold hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                {text.demo}
              </a>
            )}
          </div>
          <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-slate-600">
            {[text.cashUpi, text.languages, text.mobile].map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <Check size={16} className="shrink-0 text-brand-600" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        {children && (
          <div id="dashboard-preview" className="mt-9 min-w-0 scroll-mt-24 sm:mt-12">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
