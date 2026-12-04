import { useLocale } from "../i18n/locale";
import { Mail } from "lucide-react";
import { focusRing, secondaryButton } from "../components/formStyles";
import PublicPageHeader from "../features/landing/PublicPageHeader";

const questions = [
  ["Where are my records stored?", "Your account and shop records are stored in your browser. Open Dukankhata in the same browser and browser profile to access them."],
  ["How do I correct a daily entry?", "Find the date under Day-wise Collections on the dashboard and select Edit. Save the updated entry to refresh your reports."],
  ["How do I export my records?", "Choose a date range on Dashboard, Credit Customers, or Expenses, then select Export CSV."],
];

export default function ContactPage() {
  const { t } = useLocale();
  const email = import.meta.env.VITE_CONTACT_EMAIL?.trim();

  return (
    <>
      <PublicPageHeader title={t("Contact Us")}>{t("Get help using Dukankhata, from finding your shop records to correcting an entry or exporting a report.")}</PublicPageHeader>
      <div className="mx-auto grid max-w-7xl items-start gap-5 px-4 py-11 sm:px-8 sm:py-16 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-8 lg:px-12">
        <section aria-labelledby="contact-email" className="rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:p-7">
          <span className="grid size-11 place-items-center rounded-xl bg-brand-100 text-brand-700"><Mail size={22} aria-hidden="true" /></span>
          <h2 id="contact-email" className="mt-4 text-2xl font-semibold tracking-tight">{t("Email support")}</h2>
          {email ? (
            <>
              <p className="mt-2 leading-relaxed text-slate-600">{t("Send us your question or feedback. If something went wrong, tell us which page you were using.")}</p>
              <a href={`mailto:${email}`} className={`mt-4 inline-flex min-h-11 items-center rounded-sm font-semibold wrap-anywhere text-brand-700 underline underline-offset-4 ${focusRing}`}>{email}</a>
            </>
          ) : (
            <>
              <p className="mt-2 leading-relaxed text-slate-600">{t("Email support is currently unavailable. Find answers about entries, storage, and exports in the FAQ.")}</p>
              <a href="#questions" className={`${secondaryButton} mt-5 min-h-11`}>{t("Read the FAQ")}</a>
            </>
          )}
        </section>
        <section id="questions" aria-labelledby="questions-title" tabIndex={-1} className="scroll-mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 id="questions-title" className="text-2xl font-semibold tracking-tight">{t("Common questions")}</h2>
          <div className="mt-3 divide-y divide-slate-200">
            {questions.map(([question, answer]) => (
              <details key={question} className="py-3.5 last:pb-0">
                <summary className={`cursor-pointer rounded-sm font-medium ${focusRing}`}>{t(question)}</summary>
                <p className="mt-2 leading-relaxed text-slate-600">{t(answer)}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
