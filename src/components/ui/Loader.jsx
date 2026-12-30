// Show progress while the requested content is loading.

import { LoaderCircle } from "lucide-react";

const Loader = ({ size = 32, message, fullScreen = false, className = "" }) => {
  return (
    <div
      role="status"
      className={`
                flex flex-col items-center
                justify-center gap-3

                ${fullScreen ? "min-h-dvh" : "py-8"}

                ${className}
            `}
    >
      <LoaderCircle
        size={size}
        strokeWidth={2.5}
        className="
                    motion-safe:animate-spin
                    text-brand-600
                "
        aria-hidden="true"
      />

      {message && <p className="text-sm font-medium text-muted">{message}</p>}
    </div>
  );
};

export default Loader;
