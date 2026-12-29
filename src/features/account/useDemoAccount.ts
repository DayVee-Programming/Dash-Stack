import { useStoredState } from "@/utils/useStoredState";

// One demo profile per browser. This guard controls the preview, not access to a server.
type DemoAccount = {
  email: string;
  salt: string;
  verifier: string;
  remember: boolean;
  session: string | null;
};

const tabKey = "dashstack.demoSession";

function tabSession() {
  try {
    return sessionStorage.getItem(tabKey);
  } catch {
    return null;
  }
}

async function derivePassword(password: string, salt: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    hash: "SHA-256",
    iterations: 600_000,
    salt: encoder.encode(salt),
  }, key, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

async function credentials(password: string) {
  const salt = crypto.randomUUID();
  return { salt, verifier: await derivePassword(password, salt) };
}

export function useDemoAccount() {
  const [saved, setAccount] = useStoredState<DemoAccount | null>("dashstack.demoAccount", null);
  const [loggedOut, setLoggedOut] = useStoredState("dashstack.signedOut", false);
  const account = saved && typeof saved.email === "string" && typeof saved.salt === "string"
    && typeof saved.verifier === "string" ? saved : null;
  const signedOut = account
    ? !account.session || (!account.remember && tabSession() !== account.session)
    : loggedOut;

  async function signIn(address: string, password: string, remember: boolean, register: boolean) {
    const email = address.trim().toLowerCase();
    if (account) {
      if (register || account.email !== email) return false;
      if (await derivePassword(password, account.salt) !== account.verifier) return false;
    }
    const profile = account ?? { email, ...await credentials(password) };
    const session = crypto.randomUUID();
    if (!remember) sessionStorage.setItem(tabKey, session);
    setAccount({ ...profile, session, remember });
    setLoggedOut(false);
    return true;
  }

  function signOut() {
    if (account) setAccount({ ...account, session: null });
    setLoggedOut(true);
    try {
      sessionStorage.removeItem(tabKey);
    } catch {
      // Signing out also invalidates the stored session when tab storage is blocked.
    }
  }

  async function changePassword(current: string, next: string) {
    if (signedOut || !account || await derivePassword(current, account.salt) !== account.verifier) return false;
    const replacement = await credentials(next);
    setAccount({ ...account, ...replacement });
    return true;
  }

  return {
    email: signedOut ? "" : account?.email ?? "",
    rememberedEmail: account?.remember ? account.email : "",
    hasAccount: !!account,
    signedOut, signIn, signOut, changePassword,
  };
}
