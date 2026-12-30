// Expose browser records to React together with loading and error state.

import { useEffect, useState } from "react";
import { readList } from "./storage";

function initialResult(key, loadRecords) {
  return {
    key,
    loadRecords,
    records: loadRecords ? [] : readList(key),
    isLoading: Boolean(loadRecords),
    error: null,
  };
}

export function useRecords(key, loadRecords) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(() => initialResult(key, loadRecords));
  let current = result;
  if (result.key !== key || result.loadRecords !== loadRecords) {
    current = initialResult(key, loadRecords);
    setResult(current);
  }

  useEffect(() => {
    if (!loadRecords) {
      function syncStorage(event) {
        if (event.key === key || event.key === null) {
          setResult(initialResult(key, loadRecords));
        }
      }
      window.addEventListener("storage", syncStorage);
      return () => window.removeEventListener("storage", syncStorage);
    }

    const controller = new AbortController();
    async function load() {
      try {
        const records = await loadRecords(controller.signal);
        if (!Array.isArray(records)) throw new Error("Expected a list of records.");
        if (!controller.signal.aborted) {
          setResult({ key, loadRecords, records, isLoading: false, error: null });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key,
            loadRecords,
            records: [],
            isLoading: false,
            error: error ?? new Error("Unable to load records."),
          });
        }
      }
    }

    load();
    return () => controller.abort();
  }, [key, loadRecords, attempt]);

  function setRecords(records) {
    setResult({ key, loadRecords, records, isLoading: false, error: null });
  }

  function retry() {
    if (!loadRecords) return;
    setResult(initialResult(key, loadRecords));
    setAttempt((n) => n + 1);
  }

  return {
    retry,
    records: current.records,
    isLoading: current.isLoading,
    error: current.error,
    setRecords,
  };
}
