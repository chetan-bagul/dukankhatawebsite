// Provide translated validation feedback for the controls inside a form.

import { useState } from "react";
import { useLocale } from "../i18n/locale";
import { validationMessage } from "../i18n/formValidation";

export default function LocalizedForm({ children, ...props }) {
  const locale = useLocale();
  const [invalidField, setInvalidField] = useState(null);

  function showError(event) {
    event.preventDefault();
    const firstInvalid = Array.from(event.currentTarget.elements).find(
      (field) => field.willValidate && !field.validity.valid,
    );
    if (event.target === firstInvalid) {
      setInvalidField(firstInvalid);
      firstInvalid.focus();
    }
  }

  return (
    <form
      {...props}
      onInvalidCapture={showError}
      onInputCapture={() => setInvalidField(null)}
      onResetCapture={() => setInvalidField(null)}
    >
      {children}
      {invalidField && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
          {validationMessage(invalidField, locale)}
        </p>
      )}
    </form>
  );
}
