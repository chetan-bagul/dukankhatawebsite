// Collect shop details and pass them to the business management screen.

import { X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useLocale } from "../../i18n/locale";
import { useBusiness } from "../../context/businessContext";
import { useSession } from "../../context/sessionContext";
import LocalizedForm from "../../components/LocalizedForm";
import { fieldClass, primaryButton, secondaryButton } from "../../components/formStyles";
const fields = [
  ["name", "Business name", 150, true],
  ["businessType", "Business type", 100, true],
  ["phone", "Phone", 20, false],
  ["email", "Email", 254, false],
  ["address", "Address", 500, false],
  ["gstNumber", "GST number", 15, false],
];
export default function BusinessForm({ business, onClose }) {
  const { t } = useLocale();
  const { profile } = useSession();
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  const { saveBusiness } = useBusiness();
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      fields.map(([key]) => [
        key,
        business ? (business[key] ?? "") : key === "email" ? (profile.email ?? "") : "",
      ]),
    ),
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  async function submit(e) {
    e.preventDefault();
    if (lock.current) return;
    if (!values.name.trim() || !values.businessType.trim()) {
      setError("Business name and type are required.");
      return;
    }
    if (values.phone.trim() && !/^\+?[0-9]{10,15}$/.test(values.phone.trim())) {
      setError("Enter a valid business phone.");
      return;
    }
    if (
      values.gstNumber.trim() &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(
        values.gstNumber.trim().toUpperCase(),
      )
    ) {
      setError("Enter a valid GST number.");
      return;
    }
    lock.current = true;
    setPending(true);
    setError("");
    try {
      await saveBusiness(values, business?.id);
      onClose(true);
    } catch {
      setError("Unable to save business.");
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-label={t(business ? "Edit business" : "Add business")}
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onClose(false);
      }}
      className="m-auto w-[min(94vw,520px)] max-h-[90vh] overflow-auto rounded-2xl bg-white p-5 sm:p-6 shadow-xl backdrop:bg-black/40"
    >
      <LocalizedForm onSubmit={submit} className="space-y-5" aria-busy={pending}>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">
            {t(business ? "Edit business" : "Add business")}
          </h3>
          <button
            type="button"
            disabled={pending}
            onClick={() => onClose(false)}
            aria-label={t("Close")}
            className={secondaryButton}
          >
            <X size={18} />
          </button>
        </div>
        <fieldset disabled={pending} className="grid gap-3 sm:grid-cols-2">
          {fields.map(([key, label, maxLength, required]) => (
            <label
              key={key}
              className={`grid min-w-0 gap-1 text-sm font-medium ${["address", "gstNumber"].includes(key) ? "sm:col-span-2" : ""}`}
            >
              <span>
                {t(label)}
                {required ? " *" : ""}
              </span>
              <input
                name={key}
                className={fieldClass}
                type={key === "email" ? "email" : key === "phone" ? "tel" : "text"}
                required={required}
                maxLength={maxLength}
                value={values[key]}
                onChange={(e) => setValues((old) => ({ ...old, [key]: e.target.value }))}
              />
              {key === "email" && !business && (
                <span className="text-xs font-normal text-slate-500">
                  {t("Prefilled from your account email. You can change it.")}
                </span>
              )}
            </label>
          ))}
        </fieldset>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {t(error)}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={secondaryButton}
            disabled={pending}
            onClick={() => onClose(false)}
          >
            {t("Cancel")}
          </button>
          <button className={primaryButton} disabled={pending}>
            {t(pending ? "Saving business…" : business ? "Save changes" : "Save business")}
          </button>
        </div>
      </LocalizedForm>
    </dialog>
  );
}
