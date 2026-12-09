export interface InspectRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface InspectStrip extends InspectRect {
  label: string;
}

export interface InspectTextMetrics {
  fontSize: string;
  lineHeight: string;
  summary: string;
  color: string;
}

export interface InspectMetrics extends InspectRect {
  content: InspectRect;
  padStrips: InspectStrip[];
  anchor: string;
  tag: string;
  size: string;
  padding: string;
  gap: string | null;
  text: InspectTextMetrics | null;
}

const CONTROL_SELECTOR = [
  "button",
  "a[href]",
  "input",
  "select",
  "textarea",
  '[role="button"]',
  '[role="option"]',
  '[role="switch"]',
  '[role="radio"]',
].join(",");

function channelToHex(value: string): string {
  return Math.max(0, Math.min(255, Math.round(Number.parseFloat(value))))
    .toString(16)
    .padStart(2, "0");
}

function rgbToHex(color: string): string {
  const match = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(color);
  if (!match) return color;
  return `#${channelToHex(match[1])}${channelToHex(match[2])}${channelToHex(match[3])}`;
}

function boxShorthand(top: number, right: number, bottom: number, left: number): string {
  const t = Math.round(top);
  const r = Math.round(right);
  const b = Math.round(bottom);
  const l = Math.round(left);
  if (t === r && r === b && b === l) return `${t}px`;
  if (t === b && l === r) return `${t}px ${r}px`;
  return `${t}px ${r}px ${b}px ${l}px`;
}

function wrapsText(el: Element): boolean {
  return Array.from(el.childNodes).some(
    (node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? "").trim().length > 0
  );
}

function isControl(el: Element): boolean {
  return el.matches(CONTROL_SELECTOR);
}

function resolveTargetElement(hit: Element, root: Element | null): Element {
  let svg = (hit as SVGElement).ownerSVGElement ?? null;
  while (svg?.ownerSVGElement) {
    svg = svg.ownerSVGElement;
  }
  if (svg) return svg;

  const tagName = hit.tagName.toLowerCase();
  if (tagName === "svg" || hit.hasAttribute("data-slot") || isControl(hit)) {
    return hit;
  }

  for (
    let current = hit.parentElement;
    current && current !== root && current !== document.body;
    current = current.parentElement
  ) {
    if (isControl(current)) return current;
    if (current.hasAttribute("data-slot")) return hit;
  }

  return hit;
}

function resolveGap(el: Element, hit: Element, elStyle: CSSStyleDeclaration): string | null {
  let gapStyle = elStyle;
  for (
    let current: Element | null = hit;
    current && current !== el;
    current = current.parentElement
  ) {
    const style = getComputedStyle(current);
    if (
      (style.display.includes("flex") || style.display.includes("grid")) &&
      current.children.length > 1
    ) {
      gapStyle = style;
      break;
    }
  }

  if (!gapStyle.display.includes("flex") && !gapStyle.display.includes("grid")) {
    return null;
  }

  const columnGap = Number.parseFloat(gapStyle.columnGap) || 0;
  const rowGap = Number.parseFloat(gapStyle.rowGap) || 0;
  const gap = Math.max(columnGap, rowGap);
  return gap > 0 ? `${Math.round(gap)}px` : null;
}

function resolveTextMetrics(
  el: Element,
  hit: Element,
  elStyle: CSSStyleDeclaration
): InspectTextMetrics | null {
  const textEl = wrapsText(hit) ? hit : wrapsText(el) ? el : null;
  if (!textEl) return null;

  const style = textEl === el ? elStyle : getComputedStyle(textEl);
  const fontSize = `${Math.round(Number.parseFloat(style.fontSize) || 0)}px`;
  const lineHeight =
    style.lineHeight === "normal"
      ? "normal"
      : `${Math.round(Number.parseFloat(style.lineHeight) || 0)}px`;

  return {
    fontSize,
    lineHeight,
    summary: `${fontSize} / ${lineHeight}`,
    color: rgbToHex(style.color),
  };
}

export function measureInspectTarget(
  clientX: number,
  clientY: number,
  containerRect: DOMRect,
  overlayEl: HTMLElement | null
): InspectMetrics | null {
  const root = overlayEl?.parentElement ?? null;
  const stack = document.elementsFromPoint(clientX, clientY);

  const hit = stack.find((el) => {
    if (overlayEl && (el === overlayEl || overlayEl.contains(el))) return false;
    if (el.closest("[data-inspect-ui]")) return false;
    if (el.hasAttribute("data-inspect-stage")) return false;
    if (root && (!root.contains(el) || el === root)) return false;
    const rect = el.getBoundingClientRect();
    return rect.width >= 1 && rect.height >= 1;
  });

  if (!hit) return null;

  const target = resolveTargetElement(hit, root);
  const rect = target.getBoundingClientRect();
  const style = getComputedStyle(target);

  const pt = Number.parseFloat(style.paddingTop) || 0;
  const pr = Number.parseFloat(style.paddingRight) || 0;
  const pb = Number.parseFloat(style.paddingBottom) || 0;
  const pl = Number.parseFloat(style.paddingLeft) || 0;

  const left = rect.left - containerRect.left;
  const top = rect.top - containerRect.top;
  const width = rect.width;
  const height = rect.height;

  const padStrips: InspectStrip[] = [];
  if (pt > 0) padStrips.push({ left, top, width, height: pt, label: String(Math.round(pt)) });
  if (pb > 0) {
    padStrips.push({
      left,
      top: top + height - pb,
      width,
      height: pb,
      label: String(Math.round(pb)),
    });
  }
  if (pl > 0) {
    padStrips.push({
      left,
      top: top + pt,
      width: pl,
      height: Math.max(0, height - pt - pb),
      label: String(Math.round(pl)),
    });
  }
  if (pr > 0) {
    padStrips.push({
      left: left + width - pr,
      top: top + pt,
      width: pr,
      height: Math.max(0, height - pt - pb),
      label: String(Math.round(pr)),
    });
  }

  const tag = target.tagName.toLowerCase();
  const slot = target.getAttribute("data-slot");

  return {
    left,
    top,
    width,
    height,
    content: {
      left: left + pl,
      top: top + pt,
      width: Math.max(0, width - pl - pr),
      height: Math.max(0, height - pt - pb),
    },
    padStrips,
    anchor: slot ?? tag,
    tag,
    size: `${Math.round(width)}×${Math.round(height)}`,
    padding: boxShorthand(pt, pr, pb, pl),
    gap: resolveGap(target, hit, style),
    text: resolveTextMetrics(target, hit, style),
  };
}
