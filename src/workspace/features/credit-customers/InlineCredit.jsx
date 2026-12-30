// Capture credit information inside another form without leaving the current workflow.

import { useState, useEffect } from "react";
import CustomerDialog from "./CustomerDialog";
import { useWorkspace } from "../../context/workspaceContext";
import { useLocale } from "../../i18n/locale";
import { secondaryButton, fieldClass } from "../../components/formStyles";

export default function InlineCredit({ date, businessId, onSaved, disabled }) {
  const { customers, items } = useWorkspace();
  const { t, formatDate } = useLocale();
  const [id, setId] = useState("");
  const [mode, open] = useState("");
  const [notice, setNotice] = useState("");
  const customer = customers.records.find((c) => String(c.id) === id);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2000);
    return () => clearTimeout(timer);
  }, [notice]);
  return (
    <details className="rounded-xl border border-slate-200 bg-white p-4">
      <summary className="min-h-11 cursor-pointer font-semibold">
        <span>
          {t("Credit Customers")}
          <span className="mt-1 block text-sm font-normal text-slate-600">{formatDate(date)}</span>
        </span>
      </summary>
      <p className="my-2 text-sm text-slate-600">
        {t("Customer entries save immediately. Repeat for each customer.")}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <select
          className={fieldClass + " min-w-0 sm:max-w-xs"}
          aria-label={t("Customer")}
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          <option value="">{t("Customer")}</option>
          {customers.records
            .filter((c) => c.active)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.phone}
              </option>
            ))}
        </select>
        {[
          ["add", "Add Customer"],
          ["credit", "Add Credit"],
          ["payment", "Receive Payment"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            disabled={disabled || (key !== "add" && !customer)}
            onClick={() => open(key)}
            className={secondaryButton}
          >
            {t(label)}
          </button>
        ))}
      </div>
      {notice && (
        <p role="status" className="text-sm text-green-700">
          {t(notice)}
        </p>
      )}
      {mode && (
        <CustomerDialog
          mode={mode}
          initialDate={date}
          customer={mode === "add" ? null : customer}
          businessId={businessId}
          items={items.records}
          save={customers.save}
          onClose={() => open("")}
          onSaved={(message, result) => {
            setId(String(result.id));
            setNotice(message);
            onSaved();
          }}
        />
      )}
    </details>
  );
}
