import { WorkspaceContext } from "./workspaceContext";
import { RECORD_KEYS, updateStoredList } from "../lib/storage";
import { useRecords } from "../lib/useRecords";

function useWorkspaceCollection(key) {
  const { records, setRecords, isLoading, error } = useRecords(key);

  function commit(update) {
    const next = updateStoredList(key, update);
    setRecords(next);
  }

  return { records, isLoading, error, commit };
}

export default function WorkspaceProvider({ children }) {
  const dayEntries = useWorkspaceCollection(RECORD_KEYS.dayEntries);
  const customers = useWorkspaceCollection(RECORD_KEYS.customers);
  const items = useWorkspaceCollection(RECORD_KEYS.items);
  const expenses = useWorkspaceCollection(RECORD_KEYS.expenses);

  return (
    <WorkspaceContext.Provider value={{ dayEntries, customers, items, expenses }}>
      {children}
    </WorkspaceContext.Provider>
  );
}
