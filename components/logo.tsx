/** The QC mark. The letters take the text color and the tail takes the accent, so it fits both themes. The drawing is decorative: always put the name next to it. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 121 66" aria-hidden className={`dp-mark ${className}`}>
      <path fill="currentColor" d="M56 56H28A28 28 0 0 1 28 0H40A28 28 0 0 1 62.4 11.2L82.2 37.6A16 16 0 0 0 95 44H112L121 56H95A28 28 0 0 1 72.6 44.8L52.8 18.4A16 16 0 0 0 40 12H28A16 16 0 0 0 28 44H47ZM70.22 14.96A28 28 0 0 1 95 0H121L112 12H95A16 16 0 0 0 79.05 26.73Z" />
      <path className="dp-mark-tail" fill="var(--accent)" d="M39.25 27H54.25L83.5 66H68.5Z" />
    </svg>
  );
}
