import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { ScrollArea } from "./scroll-area";

// jsdom 缺少 ResizeObserver / matchMedia / getAnimations；Base UI 与 useTouchPrimary 会读到它们。
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent: () => false,
})) as typeof window.matchMedia;
Element.prototype.getAnimations ??= (() => []) as typeof Element.prototype.getAnimations;

afterEach(() => {
  cleanup();
});

describe("ScrollArea", () => {
  it("renders content inside the scroll area", () => {
    render(
      <ScrollArea className="h-40" aria-label="Demo list">
        <p>Item A</p>
        <p>Item B</p>
      </ScrollArea>
    );

    expect(screen.getByText("Item A")).toBeTruthy();
    expect(screen.getByText("Item B")).toBeTruthy();
    expect(document.querySelector('[data-slot="scroll-area"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="scroll-area-viewport"]')).toBeTruthy();
  });

  it("accepts horizontal orientation without crashing", () => {
    render(
      <ScrollArea className="w-40" orientation="horizontal">
        <div style={{ width: 800 }}>Wide content</div>
      </ScrollArea>
    );

    expect(screen.getByText("Wide content")).toBeTruthy();
    expect(document.querySelector('[data-slot="scroll-area"]')).toBeTruthy();
  });

  it("accepts both orientation without crashing", () => {
    render(
      <ScrollArea className="h-24 w-40" orientation="both">
        <div style={{ width: 800, height: 400 }}>Both axes</div>
      </ScrollArea>
    );

    expect(screen.getByText("Both axes")).toBeTruthy();
  });

  it("forwards viewportClassName to the viewport", () => {
    render(
      <ScrollArea viewportClassName="scroll-fade custom-viewport">
        <p>Faded</p>
      </ScrollArea>
    );

    const viewport = document.querySelector('[data-slot="scroll-area-viewport"]');
    expect(viewport?.className).toContain("custom-viewport");
  });

  it("has no a11y violations", async () => {
    const { container } = render(
      <ScrollArea className="h-32" aria-label="Accessible scroller">
        <ul>
          <li>One</li>
          <li>Two</li>
          <li>Three</li>
        </ul>
      </ScrollArea>
    );

    await expectNoA11yViolations(container);
  });
});
