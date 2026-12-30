// Give descendants access to the selected shop and business actions.

import { createContext, useContext } from "react";
export const BusinessContext = createContext(null);
export function useBusiness() {
  const value = useContext(BusinessContext);
  if (!value) throw new Error("BusinessProvider required");
  return value;
}
