// Load the owner's businesses and share the current shop selection.

import { useEffect, useRef, useState } from "react";
import { useSession } from "./sessionContext";
import { BusinessContext } from "./businessContext";
import {
  getAllBusinesses,
  createBusiness,
  updateBusiness,
} from "../features/business/api/businessService";

function isValidBusiness(business) {
  return (
    business != null &&
    (typeof business.id === "number" || typeof business.id === "string") &&
    String(business.id).trim() !== "" &&
    typeof business.name === "string" &&
    business.name.trim() !== "" &&
    typeof business.active === "boolean"
  );
}

export default function BusinessProvider({ children }) {
  const { profile } = useSession();
  const key = `dukankhata.owner.${profile.id}.selectedBusiness`;
  const [businesses, setBusinesses] = useState([]);
  const [selectedId, setSelectedId] = useState(() => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const saving = useRef(false);
  const revision = useRef(0);
  useEffect(() => {
    const requestRevision = revision.current;
    const controller = new AbortController();
    getAllBusinesses(controller.signal)
      .then((list) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(list) || !list.every(isValidBusiness))
          throw new Error("Invalid business list");
        if (requestRevision === revision.current) setBusinesses(list);
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(true);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [attempt]);
  const selectedBusiness =
    businesses.find((b) => b.active && String(b.id) === String(selectedId)) ??
    businesses.find((b) => b.active) ??
    null;
  const businessId = selectedBusiness?.id ?? null;
  useEffect(() => {
    if (loading || error) return;
    try {
      if (businessId === null) localStorage.removeItem(key);
      else localStorage.setItem(key, String(businessId));
    } catch {
      /* Selection remains available in memory. */
    }
  }, [key, businessId, loading, error]);
  function selectBusiness(id) {
    if (businesses.some((b) => b.active && String(b.id) === String(id))) setSelectedId(String(id));
  }
  async function saveBusiness(values, id) {
    if (saving.current) throw new Error("A business save is already in progress.");
    if (loading || error) throw new Error("Businesses are not ready.");
    saving.current = true;
    try {
      const saved = id == null ? await createBusiness(values) : await updateBusiness(id, values);
      if (!isValidBusiness(saved) || (id != null && String(saved.id) !== String(id))) {
        throw new Error("Invalid business response");
      }
      revision.current += 1;
      setBusinesses((previous) =>
        id == null
          ? [saved, ...previous.filter((b) => String(b.id) !== String(saved.id))]
          : previous.map((b) => (String(b.id) === String(saved.id) ? saved : b)),
      );
      if (id == null && !selectedBusiness) {
        setSelectedId((current) => current ?? String(saved.id));
      }
      return saved;
    } finally {
      saving.current = false;
    }
  }
  function retry() {
    setLoading(true);
    setError(false);
    setAttempt((n) => n + 1);
  }
  return (
    <BusinessContext.Provider
      value={{
        businesses,
        selectedBusiness,
        businessId,
        loading,
        error,
        retry,
        selectBusiness,
        saveBusiness,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
}
