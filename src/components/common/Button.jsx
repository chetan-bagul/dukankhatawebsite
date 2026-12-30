// Reuse button styling so callers can choose the action and label.

const Button = ({ children, variant = "primary", type = "button", disabled = false, onClick }) => {
  const variants = {
    primary: "btn-primary",

    secondary: "btn-secondary",

    soft: "btn-soft",

    danger: "btn-danger",

    ghost: "btn-ghost",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${variants[variant] ?? variants.primary} gap-2`}
    >
      {children}
    </button>
  );
};

export default Button;
