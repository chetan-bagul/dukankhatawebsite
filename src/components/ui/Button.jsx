// Reuse button styling so callers can choose the action and label.

import { LoaderCircle } from "lucide-react";

const Button = ({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  loading = false,
  disabled = false,
  className = "",
  ...props
}) => {
  const baseStyles = `
        inline-flex items-center justify-center gap-2
        rounded-button font-semibold
        cursor-pointer transition-colors duration-200
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-brand-500
        disabled:opacity-50
        disabled:cursor-not-allowed
    `;

  const variants = {
    primary: `
            bg-brand-600 text-white
            hover:bg-brand-700
        `,

    secondary: `
            bg-white text-slate-900
            border border-slate-300
            hover:bg-slate-50
        `,

    accent: `
            bg-accent-500 text-brand-950
            hover:bg-accent-600
        `,

    success: `
            bg-success-700 text-white
            hover:bg-green-800
        `,

    danger: `
            bg-danger-600 text-white
            hover:bg-danger-700
        `,

    outline: `
            border border-brand-600
            bg-transparent text-brand-600
            hover:bg-brand-50
        `,
  };

  const sizes = {
    sm: "min-h-11 px-3 text-sm",
    md: "min-h-12 px-5 text-sm",
    lg: "min-h-14 px-7 text-base",
  };

  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`
                ${baseStyles}
                ${variants[variant] ?? variants.primary}
                ${sizes[size] ?? sizes.md}
                ${className}
            `}
    >
      {loading && (
        <LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" />
      )}

      {children}
    </button>
  );
};

export default Button;
