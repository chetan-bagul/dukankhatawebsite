// Connect scoped browser records and server data to the active shop.

import { useLocation } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { getAllProducts } from "../features/items/api/productService";
import { useSession } from "./sessionContext";
import { WorkspaceContext } from "./workspaceContext";
import { RECORD_KEYS, updateStoredList } from "../lib/storage";
import { operation } from "../features/operations/operationsApi";
import { normalizeCustomer, customerRoute } from "../features/credit-customers/creditApiModel";
import { useRecords } from "../lib/useRecords";

// Commit browser changes to storage and React together so the visible list follows the saved list.
function useWorkspaceCollection(key) {
  const { records, setRecords, isLoading, error } = useRecords(key);

  function commit(update) {
    const next = updateStoredList(key, update);
    setRecords(next);
  }

  return { records, isLoading, error, commit };
}

export default function WorkspaceProvider({ children, businessId }) {
  const { profile } = useSession();
  const prefix = `dukankhata.owner.${profile.id}.business.${businessId}.`;
  const dayEntries = useWorkspaceCollection(prefix + RECORD_KEYS.dayEntries);
  const legacyCustomers = useWorkspaceCollection(prefix + RECORD_KEYS.customers);
  const { pathname } = useLocation();
  const needsCustomers = ["/dashboard", "/day-entry", "/credit-customers"].includes(pathname.replace(/\/$/, ""));
  const needsItems = ["/day-entry", "/credit-customers"].includes(pathname.replace(/\/$/, ""));
  const loadCustomers = useCallback(
    async (signal) =>
      (await operation(businessId, "customers", undefined, "get", signal)).map(normalizeCustomer),
    [businessId],
  );
  const serverCustomers = useRecords(prefix + "serverCustomers" + pathname, needsCustomers ? loadCustomers : null);
  async function saveCustomer(mode, id, payload) {
    const [path, method] = customerRoute(mode, id);
    const result = normalizeCustomer(await operation(businessId, path, payload, method));
    const records = serverCustomers.records.filter((c) => c.id !== result.id);
    serverCustomers.setRecords([...records, result].sort((a, b) => a.name.localeCompare(b.name)));
    return result;
  }
  const customers = { ...serverCustomers, save: saveCustomer };
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [catalog, setItems] = useState({
    records: [],
    isLoading: true,
    error: null,
    pathname: null,
    scope: null,
  });
  const itemResult =
    !needsItems ? { records: [], isLoading: false, error: null } : catalog.pathname === pathname && catalog.scope === prefix
      ? catalog
      : { records: [], isLoading: true, error: null };
  useEffect(() => {
    if (!needsItems) return;
    const controller = new AbortController();
    getAllProducts(businessId, { active: true }, controller.signal)
      .then((products) => {
        if (!Array.isArray(products)) throw new Error("Invalid product list");
        if (!controller.signal.aborted)
          setItems({
            records: products
              .filter((p) => p.active === true)
              .map((p) => ({
                id: p.id,
                name: p.name,
                price: p.sellingPrice,
                trackingType: p.trackingType,
                sellingUnit: p.sellingUnit,
              })),
            isLoading: false,
            error: null,
            pathname,
            scope: prefix,
          });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setItems({ records: [], isLoading: false, error, pathname, scope: prefix });
      });
    return () => controller.abort();
  }, [businessId, pathname, prefix, catalogAttempt, needsItems]);
  const items = {
    ...itemResult,
    retry() {
      setItems({ records: [], isLoading: true, error: null, pathname, scope: prefix });
      setCatalogAttempt((n) => n + 1);
    },
  };
  const expenses = useWorkspaceCollection(prefix + RECORD_KEYS.expenses);

  return (
    <WorkspaceContext.Provider value={{ dayEntries, customers, legacyCustomers, items, expenses }}>
      {children}
    </WorkspaceContext.Provider>
  );
}
