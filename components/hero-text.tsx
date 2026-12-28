import type { CSSProperties } from "react";

const at = (name: string, value: number) => ({ [name]: value }) as CSSProperties;

/** Types a short line once. Every letter is already in its place, so nothing on the page moves and it works without JavaScript. */
export function Typed({ children }: { children: string }) {
  const words = children.split(" ");
  let count = 0;
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="dp-typed" aria-hidden>
        {words.map((word, i) => (
          // The space ends a word, so a long title never starts a new line with a gap.
          <span key={i}>{Array.from(i < words.length - 1 ? `${word} ` : word, (letter, n) => <span key={n} style={at("--letter", count++)}>{letter}</span>)}</span>
        ))}
      </span>
    </>
  );
}

/** Splits "... orders, records and payments." into the text before the list, the three words and the end. */
export function splitKeyWords(text: string) {
  const found = /^(.*\s)([\p{L}-]+), ([\p{L}-]+),? and ([\p{L}-]+)(\.?)$/u.exec(text);
  return found && { before: found[1], words: [found[2], found[3], found[4]], after: found[5] };
}

/** Marks the last three things in a sentence. A sentence without such a list stays plain text. */
export function KeyWords({ children }: { children: string }) {
  const parts = splitKeyWords(children);
  if (!parts) return children;
  const [first, second, third] = parts.words.map((word, i) => <span key={i} className="dp-key">{word}</span>);
  return <span className="dp-keys">{parts.before}{first}, {second} and {third}{parts.after}</span>;
}
