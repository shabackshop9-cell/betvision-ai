import { useEffect, useState } from "react";

export function useReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return prefersReduced;
}

export function useAnimationConfig() {
  const reduced = useReducedMotion();
  return {
    transition: reduced ? { duration: 0 } : undefined,
    shouldAnimate: !reduced,
    spring: reduced
      ? { type: "tween" as const, duration: 0.01 }
      : { type: "spring" as const, bounce: 0.2 },
  };
}
