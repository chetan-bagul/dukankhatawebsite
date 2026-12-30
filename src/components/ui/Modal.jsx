// Present a temporary task over the current screen and delegate closing to the caller.

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

const Modal = ({
  open = false,
  onClose,
  title,
  children,
  footer,
  size = "md",
  closeLabel = "Close",
}) => {
  const dialogRef = useRef(null);

  const titleId = useId();

  const sizes = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();

        onClose?.();
      }}
      className={`
                fixed inset-0 m-auto
                w-[calc(100%-2rem)]
                max-h-[90dvh]
                overflow-y-auto
                rounded-dialog
                border border-border
                bg-white
                text-heading
                shadow-dialog
                backdrop:bg-slate-950/50
                open:motion-safe:animate-dialog-enter
                ${sizes[size] ?? sizes.md}
            `}
    >
      {/* Modal Header */}

      <div
        className="
                flex items-center justify-between
                gap-4 border-b border-border p-4 sm:p-5
            "
      >
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>

        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="
                        flex size-11 shrink-0
                        items-center justify-center
                        rounded-lg text-slate-500
                        hover:bg-slate-100
                        focus-visible:outline-2
                        focus-visible:outline-brand-500
                    "
        >
          <X size={22} />
        </button>
      </div>

      {/* Modal Body */}

      <div className="p-4 sm:p-5">{children}</div>

      {/* Modal Footer */}

      {footer && (
        <div
          className="
                    flex flex-wrap items-center justify-end
                    gap-3 border-t border-border p-4 sm:p-5
                "
        >
          {footer}
        </div>
      )}
    </dialog>
  );
};

export default Modal;
