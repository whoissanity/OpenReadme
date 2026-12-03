import { useEffect, useState } from "react";
import { deleteAccount, me, signOut, type Me } from "../lib/auth";
import "../site/auth.css";

const FAILURES: Record<string, string> = {
  state: "That sign-in link didn’t match this browser. Try again.",
  expired: "That sign-in link expired. Try again.",
  busy: "Too many sign-in attempts from here. Wait a few minutes.",
  denied: "The sign-in was cancelled or refused.",
  github: "GitHub couldn’t be reached right now. Try again in a moment.",
  google: "Google couldn’t be reached right now. Try again in a moment.",
  off: "That sign-in option isn’t set up yet.",
};

export default function AuthPage() {
  const [user, setUser] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    me().then((value) => {
      if (!live) return;
      setUser(value);
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get("error");
    if (reason) setFailure(FAILURES[reason] ?? "That sign-in didn’t finish. Try again.");
  }, []);

  async function remove() {
    if (!window.confirm("Delete your account, sessions and saved configs? This cannot be undone.")) return;
    setBusy(true);
    const ok = await deleteAccount();
    setBusy(false);
    if (ok) {
      setUser(null);
      setFailure("Your account and its data are deleted.");
    } else {
      setFailure("That didn’t work. Reload and try again.");
    }
  }

  return (
    <div className="or-page au">
      <header className="or-head">
        <a className="or-brand" href="/">
          BetterReadme
        </a>
        <p className="or-head-note">Accounts · one profile, every world</p>
        <nav className="or-nav" aria-label="Site">
          <a className="or-nav-builder" href="/readme-builder">
            Builder
          </a>
          <a href="/">Home</a>
        </nav>
      </header>

      <main className="au-main">
        <div className="au-stage">
          <div className="au-block" aria-hidden="true" />

          {!ready ? (
            <section className="au-card" aria-live="polite">
              <p className="au-label">Account</p>
              <h1 className="au-title">One moment</h1>
              <p className="au-lede">Checking who’s signed in…</p>
            </section>
          ) : user ? (
            <section className="au-card au-done" aria-live="polite">
              <p className="au-label">Signed in</p>
              <h1 className="au-title">You’re in, @{user.login}</h1>
              <p className="au-lede">
                {user.name ? `${user.name} · ` : ""}Your saved configs live in this account.
              </p>
              <div className="au-actions">
                <a className="or-cta" href="/readme-builder">
                  Open the builder
                </a>
                <button type="button" className="or-ghost" disabled={busy} onClick={() => signOut()}>
                  Sign out
                </button>
              </div>
              <p className="au-alt">
                <a href="/api/export">Download my data</a>
                {" · "}
                <button type="button" className="au-link" disabled={busy} onClick={remove}>
                  Delete my account
                </button>
              </p>
            </section>
          ) : (
            <section className="au-card">
              <p className="au-label">Account</p>
              <h1 className="au-title">Sign in or sign up</h1>
              <p className="au-lede">
                No password: GitHub or Google confirms who you are, and BetterReadme keeps only your
                name, handle and avatar.
              </p>
              {failure ? (
                <p className="au-failure" role="alert">
                  {failure}
                </p>
              ) : null}
              <div className="au-providers">
                <a className="or-cta au-submit" href="/auth/login">
                  Continue with GitHub
                </a>
                <a className="or-cta au-submit" href="/auth/google">
                  Continue with Google
                </a>
              </div>
              <p className="au-alt">
                Your configs stay with your account. The builder still works without signing in.
              </p>
            </section>
          )}
        </div>

        <p className="au-terms">
          GitHub shares your public profile only. Google shares your name, avatar and address — no
          repositories, no contacts.
        </p>
      </main>
    </div>
  );
}
