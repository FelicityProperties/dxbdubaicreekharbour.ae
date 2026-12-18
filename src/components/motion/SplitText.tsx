import type { CSSProperties, ElementType } from "react";

// Ported from dubaihomevaluation.com (src/components/motion/SplitText.tsx). Splits a line of copy into word boxes that
// can move (the home film's headline, headings revealed line by line) without changing how it reads or wraps: the words
// stay the heading's own text (no hidden copy, no aria-label), and the spaces stay text between the boxes, so screen
// readers, search engines and copy-paste get the line exactly as before. Deterministic (no Intl.Segmenter, whose
// dictionaries differ between the server and browsers), so it hydrates.

const CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\uf900-\ufaff]/;
// Punctuation that may not start a line stays with the character before it; opening brackets and quotes with the one after.
const CLOSE = /[，。、！？；：）」』】》〉”’…·,.!?;:)\]}%]/;
const OPEN = /[（「『【《〈“‘([{]/;
const ARABIC = /[\u0600-\u06ff\u0750-\u077f\ufb50-\ufdff\ufe70-\ufeff]/;
const LATIN = /[A-Za-z0-9\u00c0-\u024f]/;

function splitCjk(chunk: string): string[] {
  const out: string[] = [];
  let open = "";
  for (const ch of Array.from(chunk)) {
    const prev = out[out.length - 1];
    if (OPEN.test(ch)) open += ch;
    else if (CLOSE.test(ch) && prev !== undefined && !open) out[out.length - 1] = prev + ch;
    else if (!CJK.test(ch) && LATIN.test(ch) && prev !== undefined && !open && LATIN.test(prev.slice(-1))) out[out.length - 1] = prev + ch; // "AED", "2026" inside Chinese stay one box
    else {
      out.push(open + ch);
      open = "";
    }
  }
  if (open) out.push(open);
  return out;
}

/** The boxes of a line: words, and the whitespace between them (kept as text). */
export function splitWords(text: string): string[] {
  const tokens: string[] = [];
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue;
    if (/^\s+$/.test(part)) tokens.push(part);
    else if (CJK.test(part)) tokens.push(...splitCjk(part));
    else tokens.push(part);
  }
  if (!ARABIC.test(text)) return tokens;
  // In Arabic, word boxes are laid out right to left: a run of Latin words or digits ("Creek Harbour", "2 bedrooms")
  // stays one box, so it still reads left to right.
  const merged: string[] = [];
  for (const t of tokens) {
    const n = merged.length;
    const space = merged[n - 1];
    const before = merged[n - 2];
    if (n >= 2 && !ARABIC.test(t) && LATIN.test(t) && space === " " && before !== undefined && !ARABIC.test(before) && LATIN.test(before)) {
      merged[n - 2] = `${before} ${t}`;
      merged.pop();
    } else merged.push(t);
  }
  return merged;
}

const isSpace = (t: string) => /^\s+$/.test(t);

export type SplitTextProps = {
  /** The line. One "|" marks where it breaks onto a second line (the translations keep it). */
  text: string;
  /** The second line in italics (the home page's headline). */
  emLast?: boolean | undefined;
  as?: ElementType | undefined;
  id?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  /** Reveal the words line by line, each line rising behind its own mask, when the element enters the screen. */
  reveal?: boolean | undefined;
  /** Milliseconds before the reveal starts. */
  delay?: number | undefined;
};

/**
 * `<SplitText as="h2" text={t("Payment plans|at a glance")} reveal />`: a heading whose words rise line by line when it
 * enters the screen (the runtime in src/lib/motion.ts plays it). In the film's first scene (.film-title) the words
 * instead materialise one after another as the page loads (src/styles/motion.css).
 */
export function SplitText({ text, emLast = false, as: Tag = "span", id, className, style, reveal, delay }: SplitTextProps) {
  let i = 0;
  const boxes = (line: string) =>
    splitWords(line).map((t, k) =>
      isSpace(t) ? (
        t
      ) : (
        <span key={k} data-word="">
          <span style={{ "--i": i++ } as CSSProperties}>{t}</span>
        </span>
      ),
    );
  const [first = "", second] = text.split("|");
  const reveals = reveal ? { "data-reveal": "lines", "data-reveal-delay": delay } : {};
  return (
    <Tag id={id} className={className} style={style} {...reveals}>
      {boxes(first)}
      {second !== undefined && (
        <>
          <br />
          {emLast ? <em>{boxes(second)}</em> : boxes(second)}
        </>
      )}
    </Tag>
  );
}
