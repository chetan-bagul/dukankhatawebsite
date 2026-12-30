// Collect ingredient details in the appropriate dialog for the chosen action.

import { useCallback, useRef, useState } from "react";
import { Archive, Package, Pencil, Plus, RotateCcw } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { Modal, Select, Input } from "../inventory/Controls";
import {
  inventoryPanel,
  inventoryPrimary,
  inventorySecondary,
  inventoryDanger,
  StatusBadge,
  IconTile,
  Feedback,
  EmptyState,
  LoadingState,
} from "../inventory/InventoryUI";
import { operation } from "../operations/operationsApi";
import useResource from "../inventory/useResource";
import { packagePayload } from "./ingredientModel";

export function IngredientEditor({ businessId, ingredient, close, saved }) {
  const { t, translateError } = useLocale();
  const [name, setName] = useState(ingredient?.name || "");
  const [unit, setUnit] = useState(ingredient?.baseUnit || "ML");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);

  async function save(e) {
    e.preventDefault();
    if (lock.current) return;
    if (!name.trim()) return setError(t("Ingredient name is required"));
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await operation(
        businessId,
        ingredient ? "ingredients/" + ingredient.id : "ingredients",
        ingredient ? { name: name.trim() } : { name: name.trim(), baseUnit: unit },
        ingredient ? "put" : "post",
      );
      saved();
    } catch (e) {
      setError(translateError(e.response?.data?.message || e.message));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <Modal
      inventory
      title={t(ingredient ? "Edit ingredient" : "Add ingredient")}
      subtitle={ingredient?.name}
      busy={busy}
      close={close}
    >
      <form onSubmit={save} className="space-y-4">
        {error && <Feedback error>{error}</Feedback>}
        <Input
          label={t("Ingredient name")}
          value={name}
          change={setName}
          required
          maxLength={150}
          disabled={busy}
        />
        <Select
          label="Base unit"
          value={unit}
          change={setUnit}
          disabled={busy || Boolean(ingredient)}
          options={["ML", "GRAM", "PIECE"].map((u) => [u, t(u)])}
        />
        {ingredient && (
          <p className="text-sm text-slate-500">
            {t("The base unit cannot be changed after creation.")}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
          <button type="button" className={inventorySecondary} disabled={busy} onClick={close}>
            {t("Cancel")}
          </button>
          <button type="submit" className={inventoryPrimary} disabled={busy}>
            {t(busy ? "Saving…" : "Save")}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function PackageEditor({ businessId, ingredient, close, changed }) {
  const { t, translateError, formatNumber } = useLocale();
  const [revision, setRevision] = useState(0);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const root = "ingredients/" + ingredient.id + "/packages";
  const load = useCallback(
    (signal) => {
      void revision;
      return operation(businessId, root, undefined, "get", signal);
    },
    [businessId, root, revision],
  );
  const list = useResource(load);

  async function run(path, data, method) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await operation(businessId, path, data, method);
      setDraft(null);
      setRevision((n) => n + 1);
      changed();
    } catch (e) {
      setError(translateError(e.response?.data?.message || e.message));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function submit(e) {
    e.preventDefault();
    try {
      const payload = packagePayload(draft.name, draft.quantity, ingredient.baseUnit);
      run(root + (draft.id ? "/" + draft.id : ""), payload, draft.id ? "put" : "post");
    } catch (e) {
      setError(t(e.message));
    }
  }

  function edit(item) {
    setError("");
    setDraft({ id: item.id, name: item.packageName, quantity: String(item.quantityPerPackage) });
  }

  return (
    <Modal
      inventory
      title={t("Manage packages")}
      subtitle={ingredient.name + " · " + t("Base unit") + ": " + t(ingredient.baseUnit)}
      busy={busy}
      close={close}
    >
      <div className="space-y-3">
        {error && <Feedback error>{error}</Feedback>}
        {list.loading && <LoadingState label={t("Loading…")} rows={2} />}
        {list.error && (
          <Feedback error>
            {t("Packages unavailable. Use the base unit.")}{" "}
            <button
              type="button"
              onClick={() => setRevision((n) => n + 1)}
              className="font-semibold underline"
            >
              {t("Retry")}
            </button>
          </Feedback>
        )}

        {!draft && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={busy}
              className={inventoryPrimary}
              onClick={() => {
                setDraft({ name: "", quantity: "" });
                setError("");
              }}
            >
              <Plus size={17} aria-hidden="true" />
              {t("Add package")}
            </button>
          </div>
        )}
        {!list.loading && list.data?.length === 0 && (
          <EmptyState>{t("No packages found")}</EmptyState>
        )}

        {draft && (
          <form
            onSubmit={submit}
            className="space-y-3 rounded-xl border border-brand-100 bg-brand-50 p-4"
          >
            <h3 className="font-semibold">{t(draft.id ? "Edit package" : "Add package")}</h3>
            <Input
              label={t("Package name")}
              required
              disabled={busy}
              maxLength={100}
              value={draft.name}
              change={(name) => setDraft((d) => ({ ...d, name }))}
            />
            <Input
              label={t("Quantity per package") + " (" + t(ingredient.baseUnit) + ")"}
              required
              disabled={busy}
              min={ingredient.baseUnit === "PIECE" ? 1 : 0.001}
              step={ingredient.baseUnit === "PIECE" ? 1 : 0.001}
              type="number"
              value={draft.quantity}
              change={(quantity) => setDraft((d) => ({ ...d, quantity }))}
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={busy}
                className={inventorySecondary}
                onClick={() => setDraft(null)}
              >
                {t("Cancel")}
              </button>
              <button type="submit" disabled={busy} className={inventoryPrimary}>
                {t(busy ? "Saving…" : "Save")}
              </button>
            </div>
          </form>
        )}

        {!list.loading &&
          list.data?.map((item) => (
            <article key={item.id} className={inventoryPanel + " p-3"}>
              <div className="flex flex-wrap items-start gap-3">
                <IconTile icon={Package} tone="blue" />
                <div className="min-w-0 flex-[1_1_8rem]">
                  <h3 className="break-words font-semibold">{item.packageName}</h3>
                  <p className="mt-1 break-words text-sm text-slate-500">
                    {t("{quantity} per package", {
                      quantity: formatNumber(item.quantityPerPackage) + " " + t(item.baseUnit),
                    })}
                  </p>
                </div>
                <StatusBadge tone={item.active ? "green" : "neutral"}>
                  {t(item.active ? "Active" : "Inactive")}
                </StatusBadge>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  disabled={busy || !item.active}
                  className={inventorySecondary}
                  onClick={() => edit(item)}
                >
                  <Pencil size={16} aria-hidden="true" className="shrink-0" />
                  {t("Edit")}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className={item.active ? inventoryDanger : inventorySecondary}
                  onClick={() => {
                    if (
                      window.confirm(
                        t(item.active ? "Archive this package?" : "Restore this package?"),
                      )
                    ) {
                      run(
                        root + "/" + item.id + (item.active ? "/archive" : "/restore"),
                        {},
                        "patch",
                      );
                    }
                  }}
                >
                  {item.active ? (
                    <Archive size={16} aria-hidden="true" className="shrink-0" />
                  ) : (
                    <RotateCcw size={16} aria-hidden="true" className="shrink-0" />
                  )}
                  {t(item.active ? "Archive" : "Restore")}
                </button>
              </div>
            </article>
          ))}
      </div>
    </Modal>
  );
}
