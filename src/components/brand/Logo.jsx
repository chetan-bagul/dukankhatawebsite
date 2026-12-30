// Display the shop brand consistently across navigation surfaces.

import { Store } from "lucide-react";
import { Link } from "react-router-dom";

const Logo = ({ to = "/", showTagline = false, className = "" }) => {
  return (
    <Link
      to={to}
      aria-label="DukaanKhata Home"
      className={`
                inline-flex shrink-0
                items-center gap-2.5
                rounded-lg
                focus-visible:outline-2
                focus-visible:outline-brand-500
                ${className}
            `}
    >
      {/* Brand Icon */}

      <div
        className="
                flex size-10 sm:size-12
                shrink-0
                items-center justify-center
                rounded-xl bg-brand-600
            "
      >
        <Store size={24} strokeWidth={2} className="text-white" aria-hidden="true" />
      </div>

      {/* Brand Text */}

      <div className="flex flex-col">
        <div
          className="
                    whitespace-nowrap
                    text-xl sm:text-2xl
                    font-bold tracking-tight
                    leading-tight
                "
        >
          <span className="text-brand-950">Dukan</span>

          <span className="text-brand-500">khata</span>
        </div>

        {showTagline && (
          <span
            className="
                        text-[10px]
                        font-semibold
                        uppercase
                        tracking-widest
                        text-muted
                    "
          >
            Shop Management
          </span>
        )}
      </div>
    </Link>
  );
};

export default Logo;
