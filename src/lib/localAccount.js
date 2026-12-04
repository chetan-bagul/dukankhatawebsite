const ACCOUNT_KEY = "salesLedger.account";
const SESSION_KEY = "salesLedger.session";
const PREVIOUS_PROFILE_KEY = "salesLedger.profile";
const passwordIterations = 600_000;

function readAccount() {
  return JSON.parse(localStorage.getItem(ACCOUNT_KEY) || "null");
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

async function derivePasswordHash(password, salt) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Open Dukankhata on localhost or over HTTPS to use account sign-in.");
  }

  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
  );
  const hash = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: passwordIterations }, key, 256
  );
  return btoa(String.fromCharCode(...new Uint8Array(hash)));
}

export function readPreviousProfile() {
  try {
    const profile = JSON.parse(localStorage.getItem(PREVIOUS_PROFILE_KEY) || "null");
    return {
      name: typeof profile?.name === "string" ? profile.name : "",
      email: typeof profile?.email === "string" ? profile.email : "",
    };
  } catch {
    return { name: "", email: "" };
  }
}

export function readSession() {
  try {
    const account = readAccount();
    return account && sessionStorage.getItem(SESSION_KEY) === account.id ? account.profile : null;
  } catch {
    return null;
  }
}

export async function signUp({ name, email, password }) {
  if (!name.trim() || !normalizeEmail(email) || password.length < 12 || password.length > 128) {
    throw new Error("Enter your name, email, and a password between 12 and 128 characters.");
  }
  if (readAccount()) {
    throw new Error("This workspace already has an account. Sign in to continue.");
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordHash = await derivePasswordHash(password, salt);
  if (readAccount()) {
    throw new Error("This workspace already has an account. Sign in to continue.");
  }
  const account = {
    id: crypto.randomUUID(),
    profile: { name: name.trim(), email: normalizeEmail(email) },
    salt: Array.from(salt),
    passwordHash,
  };
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  sessionStorage.setItem(SESSION_KEY, account.id);
  return account.profile;
}

export async function signIn({ email, password }) {
  const account = readAccount();
  if (!account || normalizeEmail(email) !== account.profile.email ||
      await derivePasswordHash(password, Uint8Array.from(account.salt)) !== account.passwordHash) {
    throw new Error("The email or password is incorrect.");
  }
  sessionStorage.setItem(SESSION_KEY, account.id);
  return account.profile;
}

export function saveAccountProfile(profile) {
  const account = readAccount();
  if (!account || sessionStorage.getItem(SESSION_KEY) !== account.id) {
    throw new Error("Sign in again to save your profile.");
  }
  const next = { name: profile.name.trim(), email: normalizeEmail(profile.email) };
  if (!next.email) throw new Error("Enter the email you use to sign in.");
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ ...account, profile: next }));
  return next;
}

export function signOut() {
  sessionStorage.removeItem(SESSION_KEY);
}
