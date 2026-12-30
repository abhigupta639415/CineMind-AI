import { useEffect, useState } from "react";

/** True while at least `amount` of the element is in the window. */
const useOnScreen = (ref, amount = 0.5) => {
  const [isOnScreen, setIsOnScreen] = useState(true);

  useEffect(() => {
    if (!ref.current || !window.IntersectionObserver) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setIsOnScreen(entry.intersectionRatio >= amount),
      { threshold: [0, amount] }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, amount]);

  return isOnScreen;
};

export default useOnScreen;
