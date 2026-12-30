// Reuse the brand loader for initial session and route preparation.
import { Store } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { feedbackMessages } from "../../i18n/feedbackMessages";
import Loader from "../ui/Loader";

export default function ScreenLoader({ checking = false }) {
  const { language } = useLocale();
  const t = feedbackMessages[language] ?? feedbackMessages.en;
  return (
    <div className="grid min-h-dvh place-items-center bg-background p-4">
      <div className="w-full max-w-sm rounded-card border border-border bg-white p-6 text-center sm:p-8">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-500 text-white">
          <Store size={27} aria-hidden="true" />
        </span>
        <p className="mt-3 text-xl font-bold tracking-tight text-heading">
          Dukan<span className="text-brand-500">khata</span>
        </p>
        <Loader className="py-5" message={checking ? t.checking : t.loading} />
      </div>
    </div>
  );
}
