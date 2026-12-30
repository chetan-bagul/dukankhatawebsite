// Give a short label a consistent visual treatment.

const Badge = ({
  children,
  variant = "default",
  size = "sm",
  dot = false,
  className = "",
  ...props
}) => {
  const baseStyles = `
        inline-flex items-center gap-1.5
        rounded-full
        font-medium
    `;

  const variants = {
    default: `
            bg-slate-100
            text-slate-700
        `,

    primary: `
            bg-brand-100
            text-brand-700
        `,

    accent: `
            bg-accent-100
            text-warning-800
        `,

    success: `
            bg-success-100
            text-success-700
        `,

    warning: `
            bg-warning-100
            text-warning-800
        `,

    danger: `
            bg-danger-100
            text-danger-700
        `,
  };

  const sizes = {
    sm: "px-2.5 py-1 text-xs",

    md: "px-3 py-1.5 text-sm",

    lg: "px-4 py-2 text-base",
  };

  return (
    <span
      {...props}
      className={`
                ${baseStyles}
                ${variants[variant] ?? variants.default}
                ${sizes[size] ?? sizes.sm}
                ${className}
            `}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="
                        size-1.5 shrink-0
                        rounded-full bg-current
                    "
        />
      )}

      {children}
    </span>
  );
};

export default Badge;
