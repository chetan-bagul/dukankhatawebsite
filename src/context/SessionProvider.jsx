import { useState } from "react";
import { readSession, saveAccountProfile, signIn, signOut, signUp } from "../lib/localAccount";
import { SessionContext } from "./sessionContext";

export default function SessionProvider({ children }) {
  const [profile, setProfile] = useState(readSession);

  async function authenticate(mode, credentials) {
    const account = await (mode === "sign-up" ? signUp(credentials) : signIn(credentials));
    setProfile(account);
  }

  function saveProfile(next) {
    const saved = saveAccountProfile(next);
    setProfile(saved);
    return saved;
  }

  function logout() {
    try {
      signOut();
    } finally {
      setProfile(null);
    }
  }

  return (
    <SessionContext.Provider value={{ profile, authenticate, saveProfile, logout }}>
      {children}
    </SessionContext.Provider>
  );
}
