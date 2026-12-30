// Frame related content with consistent spacing and borders.

const Card = ({ children, variant = "default", padding = "md", className = "", ...props }) => {
  const baseStyles = `
        min-w-0
        rounded-card
        border
    `;

  const variants = {
    default: `
            bg-white
            border-border
            text-heading
        `,

    primary: `
            bg-brand-600
            border-brand-600
            text-white
        `,

    accent: `
            bg-accent-50
            border-accent-200
            text-heading
        `,

    success: `
            bg-success-50
            border-success-200
            text-success-800
        `,

    danger: `
            bg-danger-50
            border-danger-200
            text-danger-800
        `,
  };

  const paddings = {
    none: "p-0",
    sm: "p-3",
    md: "p-5",
    lg: "p-6 sm:p-8",
  };

  return (
    <div
      {...props}
      className={`
                ${baseStyles}
                ${variants[variant] ?? variants.default}
                ${paddings[padding] ?? paddings.md}
                ${className}
            `}
    >
      {children}
    </div>
  );
};

export default Card;
