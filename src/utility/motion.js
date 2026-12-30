// Shared timing, so everything moves like it belongs to the same place.
export const reveal = [0.22, 1, 0.36, 1];
export const slide = { type: "spring", stiffness: 420, damping: 38 };

export const prefersReducedMotion = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/**
 * Sends a copy of `from` across the page to `to`. Resolves when it lands, or at once when
 * motion is turned off.
 */
export const flyCopy = async (from, to, duration = 380) => {
  if (!from?.animate || !to || prefersReducedMotion()) return;
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const copy = from.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, {
    position: "fixed",
    left: `${start.left}px`,
    top: `${start.top}px`,
    width: `${start.width}px`,
    margin: "0",
    zIndex: "60",
    pointerEvents: "none",
  });
  document.body.append(copy);
  const middle = end.top + end.height / 2 - (start.top + start.height / 2);
  const flight = copy.animate(
    [
      { transform: "none", opacity: 1 },
      { transform: `translate(${end.left - start.left}px, ${middle}px)`, opacity: 1, offset: 0.85 },
      { transform: `translate(${end.left - start.left}px, ${middle}px)`, opacity: 0 },
    ],
    { duration, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  );
  await flight.finished.catch(() => {});
  copy.remove();
};
