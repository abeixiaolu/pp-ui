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
    color !== "buttontext" &&
    !/rgba\((?:\d*,\s*){3}0\)/i.test(color) &&
    !/^#(?:[0-9a-f]{3}0|[0-9a-f]{6}00)$/i.test(color)
  );
}

function resolveWaveColor(target: HTMLElement): string {
  const surface = target.querySelector<HTMLElement>('[data-slot="button-surface"]');
  const nodes = surface ? [surface, target] : [target];

  for (const node of nodes) {
    const style = getComputedStyle(node);
    // Prefer fill color so solid primary/destructive waves stay brand-colored.
    const found = [style.backgroundColor, style.borderTopColor, style.color].find(
      (value) => typeof value === "string" && isValidWaveColor(value)
    );
    if (found) return found;
  }

  const cssPrimary = getComputedStyle(target).getPropertyValue("--pp-primary").trim();
  return cssPrimary || "var(--pp-primary)";
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function showWave(target: HTMLElement) {
  const rect = target.getBoundingClientRect();
  const radius = getComputedStyle(target).borderRadius;
  const color = resolveWaveColor(target);

  // Portal to body so ancestor overflow (e.g. docs DemoBox) cannot clip the halo.
  const wave = document.createElement("span");
  wave.dataset.slot = "button-wave";
  wave.className = "pp-wave";
  wave.setAttribute("aria-hidden", "true");
  Object.assign(wave.style, {
    position: "fixed",
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: radius,
    color,
    zIndex: "10000",
  });
  document.body.appendChild(wave);

  const cleanup = () => {
    wave.removeEventListener("transitionend", onTransitionEnd);
    wave.remove();
  };

  const onTransitionEnd = (transitionEvent: TransitionEvent) => {
    if (
      transitionEvent.target === wave &&
      (transitionEvent.propertyName === "opacity" || transitionEvent.propertyName === "box-shadow")
    ) {
      cleanup();
    }
  };

  wave.addEventListener("transitionend", onTransitionEnd);
  requestAnimationFrame(() => {
    wave.classList.add("pp-wave-active");
  });
  window.setTimeout(cleanup, 2000);
}

/**
 * Ant Design-style click wave. Portals to `document.body` so overflow parents cannot clip it.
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
      showWave(node);
    };

    node.addEventListener("click", onClick);
    return () => {
      node.removeEventListener("click", onClick);
    };
  }, [ref, enabled]);
}
