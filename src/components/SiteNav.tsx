/**
 * The workspace header, transcribed from the readme-builder page markup
 * (`data-variant="workspace"`: Templates is active, Sign in + Get started free).
 */
export default function SiteNav() {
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
        <div className="_links_rcbuc_42">
          <div className="_megaWrap_rcbuc_89">
            <button
              type="button"
              className="_link_rcbuc_42"
              data-active="true"
              aria-expanded="false"
              aria-controls="nav-menu-templates"
            >
              Templates{" "}
              <svg
                className="_chevron_rcbuc_47"
                width={12}
                height={12}
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 4.5L6 7.5L9 4.5"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <div className="_menuWrap_rcbuc_50">
            <button
              type="button"
              className="_link_rcbuc_42"
              aria-expanded="false"
              aria-controls="nav-menu-portfolio"
            >
              Portfolio{" "}
              <svg
                className="_chevron_rcbuc_47"
                width={12}
                height={12}
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 4.5L6 7.5L9 4.5"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <div className="_menuWrap_rcbuc_50">
            <button
              type="button"
              className="_link_rcbuc_42"
              aria-expanded="false"
              aria-controls="nav-menu-community"
            >
              Community{" "}
              <svg
                className="_chevron_rcbuc_47"
                width={12}
                height={12}
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 4.5L6 7.5L9 4.5"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <div className="_menuWrap_rcbuc_50">
            <button
              type="button"
              className="_link_rcbuc_42"
              aria-expanded="false"
              aria-controls="nav-menu-learn"
            >
              Learn{" "}
              <svg
                className="_chevron_rcbuc_47"
                width={12}
                height={12}
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 4.5L6 7.5L9 4.5"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <a href="/pricing" className="_link_rcbuc_42">
            Pricing
          </a>
        </div>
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
          <a
            href="https://www.gitskins.com/login"
            className="_btn_rcbuc_64 _btnGhost_rcbuc_66 _hideMobile_rcbuc_143"
          >
            Sign in
          </a>
          <a href="https://www.gitskins.com/signup" className="_btn_rcbuc_64 _btnSolid_rcbuc_68">
            <span className="_upgradeLong_rcbuc_144">Get started free</span>
            <span className="_upgradeShort_rcbuc_115">Get started</span>
          </a>
          <button
            type="button"
            className="_burger_rcbuc_78"
            aria-label="Open menu"
            aria-expanded="false"
            aria-controls="nav-mobile"
          >
            <svg
              width={20}
              height={20}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1={4} y1={7} x2={20} y2={7} />
              <line x1={4} y1={12} x2={20} y2={12} />
              <line x1={4} y1={17} x2={20} y2={17} />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
}
