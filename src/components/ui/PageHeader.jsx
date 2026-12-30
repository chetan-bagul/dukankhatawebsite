// Keep screen titles and their related controls together.

const PageHeader = ({ title, description, icon: Icon, children, className = "" }) => {
  return (
    <header
      className={`
                flex flex-col gap-4
                sm:flex-row
                sm:items-center
                sm:justify-between
                mb-6
                ${className}
            `}
    >
      {/* Left Section */}

      <div className="flex min-w-0 items-start gap-3">
        {/* Page Icon */}

        {Icon && (
          <div
            className="
                        flex size-12 shrink-0
                        items-center justify-center
                        rounded-xl
                        bg-brand-50
                        text-brand-600
                    "
          >
            <Icon size={24} strokeWidth={2} aria-hidden="true" />
          </div>
        )}

        {/* Title and Description */}

        <div className="min-w-0">
          <h1
            className="
                        text-2xl sm:text-3xl
                        font-bold tracking-tight
                        text-heading
                        wrap-break-word
                    "
          >
            {title}
          </h1>

          {description && (
            <p
              className="
                            mt-1
                            text-sm sm:text-base
                            text-muted
                        "
            >
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Right Section — Actions */}

      {children && (
        <div
          className="
                    flex flex-wrap items-center
                    gap-2
                    w-full sm:w-auto
                    sm:shrink-0
                "
        >
          {children}
        </div>
      )}
    </header>
  );
};

export default PageHeader;
