// Provide localized messages for invalid form values.

export function validationMessage(field, { t, formatNumber }) {
  const { validity } = field;
  if (validity.valueMissing) return t("Fill in this field.");
  if (validity.typeMismatch && field.type === "email") return t("Enter a valid email address.");
  if (validity.patternMismatch && field.type === "tel") return t("Enter a 10-digit mobile number.");
  if (validity.tooShort) return t("Use at least {count} characters.", { count: field.minLength });
  if (validity.tooLong) return t("Use at most {count} characters.", { count: field.maxLength });
  if (validity.rangeUnderflow)
    return t("Enter a value of at least {min}.", {
      min: field.type === "number" ? formatNumber(Number(field.min)) : field.min,
    });
  if (validity.rangeOverflow)
    return t("Enter a value of at most {max}.", {
      max: field.type === "number" ? formatNumber(Number(field.max)) : field.max,
    });
  return t("Enter a valid value.");
}
