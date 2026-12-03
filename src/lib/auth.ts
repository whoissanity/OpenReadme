import { useEffect, useState } from "react";

export type Me = { id: string; login: string; name: string | null; avatarUrl: string | null };

/** One shared request per page load: the nav and the page ask for the same session. */
let pending: Promise<Me | null> | null = null;

async function load(): Promise<Me | null> {
  try {
    const response = await fetch("/api/me", {
      credentials: "same-origin",
      headers: { accept: "application/json" },
    });
    if (!response.ok) return null;
    const parsed = (await response.json()) as { user?: Me };
    return parsed?.user ?? null;
  } catch {
    return null;
  }
}

export function me(): Promise<Me | null> {
  pending ??= load();
  return pending;
}

/** The account plus whether the sign-in check has finished; null alone is also "still asking". */
export function useAccount(): { account: Me | null; ready: boolean } {
  const [state, setState] = useState<{ account: Me | null; ready: boolean }>({
    account: null,
    ready: false,
  });
  useEffect(() => {
    let live = true;
    me().then((value) => {
      if (live) setState({ account: value, ready: true });
    });
    return () => {
      live = false;
    };
  }, []);
  return state;
}

export function useMe(): Me | null {
  return useAccount().account;
}

export async function signOut(): Promise<void> {
  pending = null;
  try {
    await fetch("/auth/logout", { method: "POST", credentials: "same-origin" });
  } catch {
    /* the cookie may still be valid; the page reload will show the truth */
  }
  window.location.assign("/");
}

export async function deleteAccount(): Promise<boolean> {
  pending = null;
  try {
    return (await fetch("/api/account", { method: "DELETE", credentials: "same-origin" })).ok;
  } catch {
    return false;
  }
}
