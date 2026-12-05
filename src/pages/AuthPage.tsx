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

/** Provider marks, drawn in currentColor so the row can invert on hover. */
function GithubMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12 .5C5.73.5.5 5.73.5 12.02c0 5.03 3.29 9.29 7.86 10.76.58.1.79-.25.79-.55v-1.94c-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .3.21.66.8.55A11.51 11.51 0 0 0 23.5 12.02C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M21.6 12.23c0-.68-.06-1.34-.17-1.97H12v3.73h5.4a4.62 4.62 0 0 1-2 3.03v2.51h3.23c1.89-1.74 2.97-4.3 2.97-7.3Z" opacity=".92" />
      <path d="M12 22c2.7 0 4.96-.9 6.62-2.44l-3.23-2.51c-.9.6-2.05.96-3.39.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.6A10 10 0 0 0 12 22Z" opacity=".72" />
      <path d="M6.41 13.89a6.02 6.02 0 0 1 0-3.83V7.47H3.07a10 10 0 0 0 0 9.02l3.34-2.6Z" opacity=".55" />
      <path d="M12 5.98c1.47 0 2.79.5 3.83 1.5l2.86-2.86C16.95 2.99 14.7 2 12 2a10 10 0 0 0-8.93 5.47l3.34 2.6C7.2 7.74 9.4 5.98 12 5.98Z" />
    </svg>
  );
}

const facts = [
  {
    n: "01",
    term: "No password",
    body: "GitHub or Google confirms who you are. There is no credential here to leak or reset.",
  },
  {
    n: "02",
    term: "Public profile only",
    body: "We keep your name, handle and avatar. No repositories, no contacts, no inbox.",
  },
  {
    n: "03",
    term: "Configs follow you",
    body: "Saved layouts and theme settings live with the account, on every machine you sign in from.",
  },
];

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
      <div className="or-grain or-grain--dark" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg">
          <filter id="au-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.804 0 0 0 0 0.722 0 0 0 0 0.902 0 0 0 0.9 0"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#au-grain)" />
        </svg>
      </div>
      <div className="or-grid" aria-hidden="true">
        {Array.from({ length: 11 }, (_, i) => (
          <span key={i} style={{ left: `${((i + 1) * 100) / 12}%` }} />
        ))}
      </div>

      <header className="or-head">
        <a className="or-brand" href="/">
          BetterReadme
        </a>
        <p className="or-head-note">Accounts · One profile, every world</p>
        <nav className="or-nav" aria-label="Site">
          <a className="or-nav-builder" href="/readme-builder">
            Builder
          </a>
          <a href="/">Home</a>
        </nav>
      </header>

      <main className="au-main">
        <section className="au-poster">
          {user ? (
            <>
              <h1 className="au-title">
                <span>You’re</span>
                <span>in.</span>
              </h1>
              <p className="au-handle">@{user.login}</p>
            </>
          ) : (
            <h1 className="au-title">
              <span>Sign in</span>
              <span>or sign up</span>
            </h1>
          )}

          <span className="au-rule" aria-hidden="true" />

          <p className="au-lede">
            {user
              ? "Your configs, sessions and saved themes are all attached to this one profile."
              : "One tap with GitHub or Google. No password to invent, nothing to verify by mail."}
          </p>

          {user ? (
            <p className="au-note">
              Signed in as {user.name ?? user.login}. Everything you build in the studio is saved to
              this account and nowhere else.
            </p>
          ) : (
            <ol className="au-facts">
              {facts.map((fact) => (
                <li key={fact.n}>
                  <div>
                    <h2 className="au-fact-term">{fact.term}</h2>
                    <p className="au-fact-body">{fact.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="au-panel" aria-live="polite">
          <div className="au-stage">
            <div className="au-card">
              {!ready ? (
                <>
                  <h2 className="au-card-title">Checking session</h2>
                  <p className="au-card-note au-card-note--plain">Looking up who’s signed in…</p>
                </>
              ) : user ? (
                <>
                  <div className="au-ident">
                    {user.avatarUrl ? (
                      <img className="au-avatar" src={user.avatarUrl} alt="" width={44} height={44} />
                    ) : null}
                    <div>
                      <h2 className="au-card-title">@{user.login}</h2>
                      <p className="au-card-lede">{user.name ?? "Configs saved to this account."}</p>
                    </div>
                  </div>
                  <div className="au-actions">
                    <a className="or-cta" href="/readme-builder">
                      Open the builder
                    </a>
                    <button type="button" className="or-ghost" disabled={busy} onClick={() => signOut()}>
                      Sign out
                    </button>
                  </div>
                  <p className="au-links">
                    <a href="/api/export">Download my data</a>
                    <span aria-hidden="true">/</span>
                    <button type="button" className="au-link" disabled={busy} onClick={remove}>
                      Delete my account
                    </button>
                  </p>
                </>
              ) : (
                <>
                  <h2 className="au-card-title">Choose a sign-in method</h2>

                  {failure ? (
                    <p className="au-failure" role="alert">
                      {failure}
                    </p>
                  ) : null}

                  <div className="au-providers">
                    <a className="au-provider au-provider--primary" href="/auth/login">
                      <GithubMark />
                      <span>Continue with GitHub</span>
                    </a>
                    <a className="au-provider" href="/auth/google">
                      <GoogleMark />
                      <span>Continue with Google</span>
                    </a>
                  </div>

                  <p className="au-card-note">
                    The builder works without an account. Signing in only keeps your configs.
                  </p>
                </>
              )}
            </div>
          </div>

          <p className="au-terms">
            GitHub shares your public profile only. Google shares your name, avatar, and email
            address (no repositories or contacts).
          </p>
        </section>
      </main>

      <footer className="or-foot">
        <span>© 2026 BetterReadme</span>
        <span className="or-foot-links">
          <a href="/readme-builder">Build</a>
          <a href="/">Home</a>
        </span>
      </footer>
    </div>
  );
}
