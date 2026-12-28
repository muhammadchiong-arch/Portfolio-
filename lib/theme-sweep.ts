/** The slant of the blue tail in the QC logo: 0.75px sideways for every 1px down. */
const SLANT = 0.75;
const TIME = 600;

let running: ViewTransition | null = null;

/**
 * Changes the theme behind a slanted blue line. Going dark, the line leaves the button and crosses the page.
 * Going light, it comes back the same way. `apply` does the real change, so the theme never depends on the motion.
 */
export function sweepTheme(next: "light" | "dark", button: HTMLElement, apply: () => void) {
  const root = document.documentElement;
  if (!document.startViewTransition) return apply();

  running?.skipTransition();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.dataset.themeSwitch = calm ? "fade" : "sweep";
  // A turn still waiting from the last press would leave the icon hidden in the picture of the old page.
  button.getAnimations({ subtree: true }).forEach((turn) => turn.cancel());

  const width = window.innerWidth;
  const height = window.innerHeight;
  const drop = SLANT * height;
  const far = width + drop + 20;
  const dark = next === "dark";
  const [from, to] = dark ? [width + 10, -drop - 10] : [-drop - 10, width + 10];
  const side = dark ? far : -far;
  const shape = (x: number) => `polygon(${x}px 0px, ${side}px 0px, ${side}px ${height}px, ${x + drop}px ${height}px)`;
  const place = (x: number) => `translateX(${x}px) skewX(${Math.atan(SLANT)}rad)`;

  const line = document.createElement("div");
  line.className = "dp-theme-line";
  line.ariaHidden = "true";
  line.style.transform = place(from);

  const move = document.startViewTransition(() => {
    apply();
    if (!calm) document.body.append(line);
  });
  running = move;

  // The browser sends clicks to the page itself while pictures are moving, so a quick second press is passed on here.
  const again = (event: MouseEvent) => {
    if (event.target !== root || running !== move) return;
    const box = button.getBoundingClientRect();
    if (event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom) button.click();
  };
  document.addEventListener("click", again);

  move.ready
    .then(() => {
      if (calm) return;
      const timing = { duration: TIME, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "both" } as const;
      root.animate({ clipPath: [shape(from), shape(to)] }, { ...timing, pseudoElement: "::view-transition-new(root)" });
      const sweep = line.animate({ transform: [place(from), place(to)] }, timing);

      // The icon turns when the line reaches the button. The button is on the right of the site and on the left of the dashboard.
      const box = button.getBoundingClientRect();
      const reach = (box.left + box.width / 2 - SLANT * (box.top + box.height / 2) - from) / (to - from);
      let delay = 0;
      for (; delay < TIME; delay += 10) {
        sweep.currentTime = delay;
        if ((sweep.effect?.getComputedTiming().progress ?? 1) >= reach) break;
      }
      sweep.currentTime = 0;
      for (const icon of button.querySelectorAll(".dp-theme-icon"))
        icon.animate([{ opacity: 0, transform: "rotate(-60deg) scale(0.6)" }, {}], { duration: 350, delay, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" });
    })
    .catch(() => {}); // Skipped, for example by a second press. The theme has still changed.

  void move.finished.finally(() => {
    line.remove();
    document.removeEventListener("click", again);
    if (running !== move) return;
    running = null;
    delete root.dataset.themeSwitch;
  });
}
