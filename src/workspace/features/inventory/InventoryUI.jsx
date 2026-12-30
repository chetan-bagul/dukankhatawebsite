// Reuse inventory labels and controls across lists and dialogs.

import Skeleton from "../../../components/ui/Skeleton";
import { CheckCircle2, ChevronRight, CircleAlert, PackageOpen, LoaderCircle } from "lucide-react";
import { focusRing, primaryButton, secondaryButton, fieldClass } from "../../components/formStyles";

// Inventory-only styles. Other workspace modules keep their existing styles.
export const inventoryPanel = "min-w-0 rounded-xl border border-slate-200 bg-white";
export const inventoryPrimary = primaryButton + " min-h-11 min-w-0";
export const inventorySecondary = secondaryButton + " min-h-11 min-w-0";
export const inventoryField = fieldClass + " min-h-11 min-w-0";
export const inventorySoft =
  "inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-50 " +
  focusRing;
export const inventoryDanger = inventorySecondary + " border-red-200 text-red-700 hover:bg-red-50";

const tones = {
  neutral: "bg-slate-100 text-slate-700",
  blue: "bg-brand-50 text-brand-700",
  green: "bg-green-50 text-green-700",
  amber: "bg-amber-50 text-amber-800",
  red: "bg-red-50 text-red-700",
};

export function StatusBadge({ children, tone = "neutral" }) {
  return (
    <span
      className={
        "inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-snug " +
        tones[tone]
      }
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      <span className="min-w-0 break-words">{children}</span>
    </span>
  );
}

export function IconTile({ icon: Icon, tone = "neutral" }) {
  return (
    <span className={"grid size-10 shrink-0 place-items-center rounded-lg " + tones[tone]}>
      <Icon size={20} aria-hidden="true" />
    </span>
  );
}

export function Metric({ label, value, className = "", valueClass = "" }) {
  return (
    <div className={"min-w-0 " + className}>
      <dt className="break-words text-sm leading-snug text-slate-500">{label}</dt>
      <dd className={"mt-1 break-words font-semibold tabular-nums leading-snug " + valueClass}>
        {value}
      </dd>
    </div>
  );
}

export function ActionButton({ icon: Icon, children, danger = false, ...props }) {
  return (
    <button
      type="button"
      className={
        "flex min-h-12 w-full min-w-0 items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-3 text-left text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 " +
        focusRing +
        (danger ? " text-red-700 hover:bg-red-50" : " text-slate-700 hover:bg-brand-50")
      }
      {...props}
    >
      <Icon
        size={18}
        aria-hidden="true"
        className={"shrink-0 " + (danger ? "text-red-700" : "text-brand-700")}
      />
      <span className="min-w-0 flex-1 break-words">{children}</span>
      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-slate-400" />
    </button>
  );
}

export function Feedback({ children, error = false }) {
  const Icon = error ? CircleAlert : CheckCircle2;
  return (
    <div
      role={error ? "alert" : "status"}
      className={
        "flex items-start gap-2 rounded-lg border p-3 text-sm " +
        (error
          ? "border-red-100 bg-red-50 text-red-800"
          : "border-green-100 bg-green-50 text-green-800")
      }
    >
      <Icon size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1 break-words">{children}</div>
    </div>
  );
}

export function EmptyState({ children, action }) {
  return (
    <div className="space-y-3 p-6 text-center text-sm text-slate-600 sm:p-8">
      <PackageOpen size={32} aria-hidden="true" className="mx-auto text-slate-400" />
      <p>{children}</p>
      {action}
    </div>
  );
}

export function LoadingState({ label, rows = 3 }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3 p-4">
      <p className="flex items-center gap-2 text-sm text-brand-700"><LoaderCircle size={17} aria-hidden="true" className="motion-safe:animate-spin" />{label}</p>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-12 rounded-lg" />
      ))}
    </div>
  );
}
