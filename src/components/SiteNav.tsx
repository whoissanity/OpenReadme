/**
 * Builder header. The clone shipped five dead mega-menu buttons and a burger
 * with no menu behind it; this keeps only what works: the wordmark, the command
 * palette, and the account action.
 */
import { useMe } from "../lib/auth";

export default function SiteNav() {
  const user = useMe();
  return (
    <nav
      className="site-navigation _nav_rcbuc_4"
      data-variant="workspace"
      aria-label="Primary navigation"
    >
      <div className="_bar_rcbuc_37">
        <a href="/" className="_brand_rcbuc_39" aria-label="BetterReadme home">
          <img src="/logo-no-bg.png" alt="" width={30} height={30} />
          BetterReadme
        </a>
        <div className="_actions_rcbuc_63">
          <button type="button" className="_search_rcbuc_70" aria-label="Search templates and pages">
            <svg
              width={15}
              height={15}
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx={7} cy={7} r={5} />
              <path d="M11 11l3.5 3.5" />
            </svg>
            <span className="_searchLabel_rcbuc_134">Search templates</span>
            <kbd className="_kbd_rcbuc_71">⌘K</kbd>
          </button>
          {user ? (
            <a href="/login" className="_btn_rcbuc_64 _btnGhost_rcbuc_66">
              @{user.login}
            </a>
          ) : (
            <a href="/auth/login" className="_btn_rcbuc_64 _btnSolid_rcbuc_68">
              Sign in with GitHub
            </a>
          )}
        </div>
      </div>
    </nav>
  );
}
