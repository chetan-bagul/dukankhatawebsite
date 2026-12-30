// Share field styling while the parent form owns the entered value.

import { useId } from "react";

const Input = ({
  label,
  id,
  type = "text",
  error,
  hint,
  required = false,
  className = "",
  ...props
}) => {
  const generatedId = useId();

  const inputId = id ?? generatedId;

  const baseStyles = `
        w-full min-h-12
        rounded-input
        border bg-white
        px-4 py-3
        text-base text-heading
        placeholder:text-slate-400
        transition-colors duration-200
        focus:outline-none
        focus:ring-2
        disabled:bg-slate-100
        disabled:cursor-not-allowed
    `;

  const stateStyles = error
    ? "border-danger-600 focus:ring-danger-100"
    : "border-slate-300 focus:border-brand-500 focus:ring-brand-100";

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold text-heading">
          {label}

          {required && <span className="ml-1 text-danger-600">*</span>}
        </label>
      )}

      <input
        {...props}
        id={inputId}
        type={type}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? inputId + "-error" : hint ? inputId + "-hint" : undefined}
        className={`
                    ${baseStyles}
                    ${stateStyles}
                    ${className}
                `}
      />

      {error ? (
        <p id={inputId + "-error"} className="text-sm text-danger-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={inputId + "-hint"} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default Input;
