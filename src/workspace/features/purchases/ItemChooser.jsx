// Select a purchase item before entering its quantity and cost.

import { useId, useState } from "react";
import { Search, ChevronDown, Check } from "lucide-react";
import { fieldClass } from "../../components/formStyles";

// Search results are visible immediately, not hidden in a second dropdown.
export default function ItemChooser({ options, value, change, disabled, t, index }) {
  const id = useId(),
    listId = id + "-list";
  const [open, setOpen] = useState(false),
    [query, setQuery] = useState(""),
    [highlight, setHighlight] = useState(0);
  const selected = options.find((x) => x.itemKey === value);
  const results = options.filter((x) =>
    x.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  function choose(item) {
    change(item);
    setOpen(false);
    setQuery("");
    setHighlight(0);
  }
  function focus() {
    if (!open) {
      setQuery("");
      setHighlight(0);
      setOpen(true);
    }
  }
  function keydown(e) {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        focus();
        return;
      }
      setHighlight((i) =>
        Math.max(0, Math.min(results.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))),
      );
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (results[highlight]) choose(results[highlight]);
    }
  }
  return (
    <div
      className="min-w-0"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <label htmlFor={id} className="text-sm font-medium">
        {t("Item")} {index + 1}
      </label>
      <div className="relative mt-1">
        <Search size={16} className="absolute top-3 left-3 text-slate-400 pointer-events-none" />
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && results[highlight] ? listId + "-" + highlight : undefined}
          aria-label={t("Item") + " " + (index + 1)}
          disabled={disabled}
          required
          autoComplete="off"
          value={open ? query : selected?.name || ""}
          placeholder={t("Search items")}
          onFocus={focus}
          onClick={focus}
          onKeyDown={keydown}
          onChange={(e) => {
            if (selected) change(null);
            setQuery(e.target.value);
            setHighlight(0);
            setOpen(true);
          }}
          className={fieldClass + " pl-9 pr-8"}
        />
        <ChevronDown
          size={16}
          className="absolute top-3 right-3 text-slate-400 pointer-events-none"
        />
      </div>
      {open && !disabled && (
        <div
          id={listId}
          role="listbox"
          aria-label={t("Search items")}
          className="mt-1 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-sm"
        >
          {results.length === 0 && (
            <p className="px-2 py-3 text-xs text-slate-500">{t("No matching items found.")}</p>
          )}
          {results.map((item, i) => (
            <div key={item.itemKey}>
              {(i === 0 || results[i - 1].itemType !== item.itemType) && (
                <p className="px-2 py-1 text-xs font-semibold text-slate-500">
                  {t(item.itemType === "INGREDIENT" ? "Ingredients" : "Resale products")}
                </p>
              )}
              <button
                id={listId + "-" + i}
                type="button"
                role="option"
                aria-selected={item.itemKey === value}
                tabIndex={-1}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(item)}
                className={
                  "flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm " +
                  (highlight === i ? "bg-brand-50" : "hover:bg-slate-50")
                }
              >
                <span className="break-words text-left">
                  {item.name}
                  <small className="block text-slate-500">
                    {t(item.baseUnit)} · {t(item.tracked ? "Tracked" : "Untracked — expense only")}
                  </small>
                </span>
                {item.itemKey === value && <Check size={16} className="text-brand-700" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
