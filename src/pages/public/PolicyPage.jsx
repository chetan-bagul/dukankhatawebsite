import { Link } from "react-router-dom";
import { useLocale } from "../../i18n/locale";
import { policyMessages, policyRoutes } from "../../i18n/policyMessages";
import { LandingFooter } from "../../components/landing/LandingSections";

export default function PolicyPage({ policy }) {
  const { language } = useLocale();
  const text = policyMessages[language] ?? policyMessages.en;
  const [title, sections] = text[policy];
  const email = import.meta.env.VITE_CONTACT_EMAIL || "dukankhata.help@gmail.com";
  return (
    <>
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        <p className="my-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{text.review}</p>
        <nav aria-label={text.title} className="mb-7 flex flex-wrap gap-2">
          {policyRoutes.map(([path, key]) => (
            <Link key={key} to={"/" + path} aria-current={key === policy ? "page" : undefined}
              className={"rounded-lg border px-3 py-2 text-sm font-medium " + (key === policy ? "border-brand-600 bg-brand-50 text-brand-800" : "border-slate-200 text-slate-700")}>{text[key][0]}</Link>
          ))}
        </nav>
        <div className="space-y-7">
          {sections.map(([heading, body]) => <section key={heading}>
            <h2 className="text-xl font-semibold text-slate-900">{heading}</h2>
            <p className="mt-2 text-base leading-7 text-slate-600">{body}</p>
          </section>)}
        </div>
        <p className="mt-8 rounded-xl border border-slate-200 p-4 text-sm break-words">{text.support}
          <a className="font-semibold text-brand-700 underline" href={"mailto:" + email}>{email}</a>
        </p>
      </article>
      <LandingFooter />
    </>
  );
}
