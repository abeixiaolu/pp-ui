import { useEffect, type RefObject } from "react";

function isValidWaveColor(color: string): boolean {
  return (
    color !== "" &&
    color !== "#fff" &&
    color !== "#ffffff" &&
    color !== "rgb(255, 255, 255)" &&
    color !== "rgba(255, 255, 255, 1)" &&
    color !== "transparent" &&
    color !== "canvastext" &&
    !/rgba\((?:\d*,\s*){3}0\)/i.test(color) &&
    !/^#(?:[0-9a-f]{3}0|[0-9a-f]{6}00)$/i.test(color)
  );
}

function resolveWaveColor(target: HTMLElement): string {
  const surface = target.querySelector<HTMLElement>('[data-slot="button-surface"]');
  const nodes = surface ? [surface, target] : [target];

  for (const node of nodes) {
    const style = getComputedStyle(node);
    const found = [style.borderTopColor, style.backgroundColor, style.color].find(
      (value) => typeof value === "string" && isValidWaveColor(value)
    );
    if (found) return found;
  }

  return "var(--pp-primary)";
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Ant-style click wave / ripple. Renders a transient overlay that expands via box-shadow.
 * Uses pp motion tokens; skipped when `enabled` is false or reduced-motion is on.
 */
export function useWave(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled || prefersReducedMotion()) return;

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return;
      if (
        node.hasAttribute("disabled") ||
        node.getAttribute("aria-disabled") === "true" ||
        node.hasAttribute("data-loading")
      ) {
        return;
      }

      const wave = document.createElement("span");
      wave.dataset.slot = "button-wave";
      wave.className = "pp-wave";
      wave.setAttribute("aria-hidden", "true");
      wave.style.color = resolveWaveColor(node);
      node.insertBefore(wave, node.firstChild);

      const cleanup = () => {
        wave.removeEventListener("transitionend", onTransitionEnd);
        wave.remove();
      };

      const onTransitionEnd = (transitionEvent: TransitionEvent) => {
        if (
          transitionEvent.target === wave &&
          (transitionEvent.propertyName === "opacity" ||
            transitionEvent.propertyName === "box-shadow")
        ) {
          cleanup();
        }
      };

      wave.addEventListener("transitionend", onTransitionEnd);
      requestAnimationFrame(() => {
        wave.classList.add("pp-wave-active");
      });
      window.setTimeout(cleanup, 800);
    };

    node.addEventListener("click", onClick);
    return () => {
      node.removeEventListener("click", onClick);
    };
  }, [ref, enabled]);
}
