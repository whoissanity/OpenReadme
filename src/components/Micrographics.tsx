type MicrographicSymbol = "crosshair" | "dotted-ring" | "registration" | "bracket" | "barcode";

type MicrographicMarkProps = {
  symbol: MicrographicSymbol;
  className?: string;
};

const SYMBOL_IDS: Record<MicrographicSymbol, string> = {
  crosshair: "readme-micro-crosshair",
  "dotted-ring": "readme-micro-dotted-ring",
  registration: "readme-micro-registration",
  bracket: "readme-micro-bracket",
  barcode: "readme-micro-barcode",
};

export function MicrographicSprite() {
  return (
    <svg className="_micrographicsSprite" aria-hidden="true" focusable="false" width="0" height="0">
      <defs>
        <symbol id={SYMBOL_IDS.crosshair} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="1 2.5" />
          <path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </symbol>
        <symbol id={SYMBOL_IDS["dotted-ring"]} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="0.5 3" strokeLinecap="round" />
        </symbol>
        <symbol id={SYMBOL_IDS.registration} viewBox="0 0 24 24">
          <path d="M8 2H2v6M16 2h6v6M22 16v6h-6M8 22H2v-6" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </symbol>
        <symbol id={SYMBOL_IDS.bracket} viewBox="0 0 24 24">
          <path d="M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </symbol>
        <symbol id={SYMBOL_IDS.barcode} viewBox="0 0 32 16">
          <path d="M1 2v12M4 2v12M7 2v12M11 2v12M13 2v12M18 2v12M21 2v12M24 2v12M29 2v12M31 2v12" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </symbol>
      </defs>
    </svg>
  );
}

export function MicrographicMark({ symbol, className }: MicrographicMarkProps) {
  return (
    <svg
      className={className ? `_micrographicMark ${className}` : "_micrographicMark"}
      viewBox={symbol === "barcode" ? "0 0 32 16" : "0 0 24 24"}
      aria-hidden="true"
      focusable="false"
    >
      <use href={`#${SYMBOL_IDS[symbol]}`} />
    </svg>
  );
}
