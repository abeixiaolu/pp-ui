import { useEffect, useState } from "react";

export type PresencePhase = "unmounted" | "entering" | "open" | "closing";

/**
 * Drives CSS enter/exit state classes (.is-open / .is-closing) cleanly while
 * keeping elements unmounted at rest.
 */
export function useAnimatedPresence(open: boolean, closeMs = 150) {
  const [prevOpen, setPrevOpen] = useState(open);
  const [phase, setPhase] = useState<PresencePhase>(open ? "open" : "unmounted");

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setPhase("entering");
    } else if (phase !== "unmounted") {
      setPhase("closing");
    }
  }

  useEffect(() => {
    if (phase === "entering") {
      let raf2: number | null = null;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setPhase("open");
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2 !== null) window.cancelAnimationFrame(raf2);
      };
    }

    if (phase === "closing") {
      const timer = window.setTimeout(() => {
        setPhase("unmounted");
      }, closeMs);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [phase, closeMs]);

  return {
    mounted: phase !== "unmounted",
    stateClass: phase === "open" ? "is-open" : phase === "closing" ? "is-closing" : "",
    phase,
  };
}
