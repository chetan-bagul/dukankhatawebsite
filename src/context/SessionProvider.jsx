// Own the signed-in profile, restore it on reload and handle expiry across screens.

import { useEffect, useRef, useState } from "react";
import { signIn, signUp, signOut } from "../features/account/api/authService";
import {
  getCurrentUser,
  updateCurrentUser,
  updatePassword,
} from "../features/account/api/userService";
import { getSessionExpiration } from "../lib/sessionActivity";
import { advanceSessionVersion, getSessionVersion } from "../lib/axiosInstance";
import { SessionContext } from "./sessionContext";
import { announceSessionChange, SESSION_SIGNAL } from "../lib/sessionSync";

export default function SessionProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState(null);
  const authBusy = useRef(false);

  async function logout() {
    if (authBusy.current) throw new Error("Authentication request already in progress.");
    authBusy.current = true;
    try {
      await signOut();
      advanceSessionVersion();
      announceSessionChange();
      setProfile(null);
      setSessionError(null);
    } catch (error) {
      if (error.response?.status !== 401) throw error;
      announceSessionChange();
      setProfile(null);
      setSessionError(null);
    } finally {
      authBusy.current = false;
    }
  }

  useEffect(() => {
    let cancelled = false;
    try { sessionStorage.removeItem("accessToken"); } catch { /* storage unavailable */ }
    let restoreAttempt = 0;

    function handleSessionExpired() {
      setProfile(null);
      setSessionError(null);
    }
    window.addEventListener("auth:expired", handleSessionExpired);

    // Ask the backend which account owns the cookie before rendering a protected route.
    async function restoreSession() {
      const attempt = ++restoreAttempt;
      const version = getSessionVersion();
      try {
        const user = await getCurrentUser();
        if (!cancelled && version === getSessionVersion()) {
          setProfile(user);
          setSessionError(null);
        }
      } catch (error) {
        if (!cancelled && version === getSessionVersion()) {
          if (error.response?.status === 401) setProfile(null);
          else setSessionError("Unable to connect to the server.");
        }
      } finally {
        if (!cancelled && attempt === restoreAttempt) setLoading(false);
      }
    }
    function handleExternalSession(event) {
      if (event.key !== SESSION_SIGNAL || !event.newValue) return;
      advanceSessionVersion();
      setProfile(null);
      setSessionError(null);
      setSessionExpired(false);
      setPasswordChanged(false);
      setLoading(true);
      restoreSession();
    }
    window.addEventListener("storage", handleExternalSession);
    restoreSession();
    return () => {
      cancelled = true;
      window.removeEventListener("auth:expired", handleSessionExpired);
      window.removeEventListener("storage", handleExternalSession);
    };
  }, []);

  const profileId = profile?.id;
  useEffect(() => {
    if (!profileId) return;
    // Only a previously authenticated session can expire. Ignore initial guest checks.
    function showExpiryNotice() {
      if (!authBusy.current) setSessionExpired(true);
    }
    window.addEventListener("auth:expired", showExpiryNotice);
    let timer;
    let cancelled = false;
    let checking = false;

    function scheduleExpiration() {
      clearTimeout(timer);
      const expiration = getSessionExpiration();
      if (!expiration || cancelled) return;
      timer = setTimeout(checkExpiration, Math.max(0, expiration - Date.now()) + 1000);
    }

    async function checkExpiration(force = false) {
      if (cancelled || checking || authBusy.current) return;
      const expiration = getSessionExpiration();
      if (!force && expiration > Date.now()) {
        scheduleExpiration();
        return;
      }
      checking = true;
      const version = getSessionVersion();
      try {
        const user = await getCurrentUser();
        if (!cancelled && version === getSessionVersion()) {
          if (user.id !== profileId) advanceSessionVersion();
          setProfile(user);
          setSessionError(null);
        }
      } catch (error) {
        if (!cancelled && version === getSessionVersion() && error.response?.status !== 401) {
          // A connection failure is not proof that the session expired.
          setSessionError("Unable to connect to the server.");
        }
      } finally {
        checking = false;
        if (!cancelled && version === getSessionVersion()) {
          if (getSessionExpiration() > Date.now()) scheduleExpiration();
          else {
            clearTimeout(timer);
            timer = setTimeout(checkExpiration, 30000);
          }
        }
      }
    }

    // A tab can sleep past its timer. Check the session again when the user returns.
    function handleVisibilityChange() {
      if (document.visibilityState === "visible") checkExpiration(true);
    }
    window.addEventListener("auth:activity", scheduleExpiration);
    const onFocus = () => checkExpiration(true);
    window.addEventListener("focus", onFocus);
    window.addEventListener("online", onFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    if (getSessionExpiration()) scheduleExpiration();
    else timer = setTimeout(checkExpiration, 30000);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("auth:expired", showExpiryNotice);
      window.removeEventListener("auth:activity", scheduleExpiration);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [profileId]);

  async function authenticate(mode, credentials) {
    if (authBusy.current) throw new Error("Authentication request already in progress.");
    authBusy.current = true;
    const version = advanceSessionVersion();
    setSessionError(null);
    try {
      if (mode === "sign-up") await signUp(credentials);
      let result;
      try {
        result = await signIn(credentials);
      } catch (error) {
        if (mode === "sign-up") {
          throw new Error("Account created. Please sign in.", {
            cause: error,
          });
        }

        throw error;
      }
      if (version !== getSessionVersion()) throw new Error("Session changed during sign in.");
      setSessionExpired(false);
      setPasswordChanged(false);
      setProfile(result.user);
      announceSessionChange();
    } finally {
      authBusy.current = false;
    }
  }

  // A successful password change ends the server session. Clear local state
  // without calling logout again against an already invalidated cookie.
  async function changePassword(credentials) {
    if (authBusy.current) throw new Error("Authentication request already in progress.");
    const version = getSessionVersion();
    authBusy.current = true;
    try {
      await updatePassword(credentials);
      if (version !== getSessionVersion()) return false;
      advanceSessionVersion();
      announceSessionChange();
      setPasswordChanged(true);
      setProfile(null);
      setSessionError(null);
      return true;
    } finally {
      authBusy.current = false;
    }
  }

  async function saveProfile(next) {
    const version = getSessionVersion();
    const saved = await updateCurrentUser({ name: next.name });
    if (version === getSessionVersion()) setProfile(saved);
    return saved;
  }

  return (
    <SessionContext.Provider
      value={{
        profile,
        sessionExpired,
        passwordChanged,
        loading,
        sessionError,
        authenticate,
        saveProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}
