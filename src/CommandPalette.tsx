import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Entry } from "./data/catalog";
import { searchEntries } from "./lib/search";

type Props = {
  entries: Entry[];
  onSelect: (entry: Entry) => void;
  onClose: () => void;
};

/**
 * Transcribed from the source's CommandPaletteWrapper: one flat list, arrow-key
 * wrap-around, Enter to select, Escape/backdrop to close, scroll lock, and the
 * previously focused element restored on close.
 */
export default function CommandPalette({ entries, onSelect, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const results = useMemo(() => searchEntries(entries, query), [entries, query]);
  const cursor = Math.min(active, Math.max(0, results.length - 1));

  useEffect(() => {
    restoreRef.current = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previous;
      restoreRef.current?.focus();
    };
  }, []);

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${cursor}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [cursor, results.length]);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => (current + 1) % Math.max(1, results.length));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => (current - 1 + results.length) % Math.max(1, results.length));
      return;
    }
    if (event.key === "Enter") {
      const entry = results[cursor];
      if (entry) {
        event.preventDefault();
        onSelect(entry);
      }
    }
  }

  return (
    <div className="palette-layer" onKeyDown={handleKeyDown}>
      <div className="palette-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search themes and pages">
        <div className="palette-input-row">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="palette-icon">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            className="palette-input"
            type="text"
            value={query}
            placeholder="Search themes and pages..."
            aria-label="Search"
            autoFocus
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
          />
          <kbd className="key">ESC</kbd>
        </div>

        <div className="palette-results" ref={listRef}>
          {results.length === 0 ? (
            <p className="palette-empty">No results</p>
          ) : (
            results.map((entry, index) => (
              <button
                key={`${entry.kind}-${entry.id}`}
                type="button"
                data-index={index}
                className={`palette-item${index === cursor ? " is-active" : ""}`}
                onMouseMove={() => setActive(index)}
                onClick={() => onSelect(entry)}
              >
                {entry.kind === "theme" ? <span className="palette-dot" aria-hidden="true" /> : null}
                <span className="palette-item-label">{entry.label}</span>
                {entry.kind === "theme" ? (
                  <span className="palette-item-desc">template</span>
                ) : null}
              </button>
            ))
          )}
        </div>

        <div className="palette-footer">
          <span>Up/down navigate</span>
          <span>/</span>
          <span>Enter select</span>
        </div>
      </div>
    </div>
  );
}
