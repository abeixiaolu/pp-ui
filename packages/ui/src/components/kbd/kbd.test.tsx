import { createRef } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Kbd, KbdGroup, formatShortcutKeys } from "./kbd";

afterEach(() => {
  cleanup();
});

describe("Kbd", () => {
  it("renders a semantic kbd element with default variant and size", () => {
    const ref = createRef<HTMLElement>();
    render(
      <Kbd ref={ref} className="custom-kbd">
        Esc
      </Kbd>
    );

    const kbd = screen.getByText("Esc");
    expect(kbd.tagName).toBe("KBD");
    expect(ref.current).toBe(kbd);
    expect(kbd.dataset.slot).toBe("kbd");
    expect(kbd.dataset.variant).toBe("default");
    expect(kbd.dataset.size).toBe("sm");
    expect(kbd.className).toContain("custom-kbd");
  });

  it("applies variant and size data attributes", () => {
    render(
      <div>
        <Kbd variant="subtle" size="md">
          Enter
        </Kbd>
        <Kbd variant="inverse" size="sm">
          K
        </Kbd>
      </div>
    );

    const enter = screen.getByText("Enter");
    expect(enter.dataset.variant).toBe("subtle");
    expect(enter.dataset.size).toBe("md");

    const key = screen.getByText("K");
    expect(key.dataset.variant).toBe("inverse");
    expect(key.dataset.size).toBe("sm");
  });

  it("uses font-sans for modifier glyphs and font-mono for letter keys", () => {
    const { container } = render(<KbdGroup keys="⌘⇧L" platform="mac" />);
    const kbds = Array.from(container.querySelectorAll("kbd"));

    expect(kbds.map((node) => node.textContent)).toEqual(["⌘", "⇧", "L"]);
    expect(kbds[0]?.className).toContain("font-sans");
    expect(kbds[1]?.className).toContain("font-sans");
    expect(kbds[2]?.className).toContain("font-mono");
    expect(kbds[2]?.className).not.toContain("font-sans");
  });

  it("formats shortcut strings and arrays across platforms", () => {
    expect(formatShortcutKeys("⌘K", "mac")).toEqual(["⌘", "K"]);
    expect(formatShortcutKeys("⌘K", "other")).toEqual(["Ctrl", "K"]);
    expect(formatShortcutKeys("Mod+Shift+P", "mac")).toEqual(["⌘", "⇧", "P"]);
    expect(formatShortcutKeys("Mod+Shift+P", "other")).toEqual(["Ctrl", "Shift", "P"]);
    expect(formatShortcutKeys(["⌥", "Enter"], "other")).toEqual(["Alt", "Enter"]);
    expect(formatShortcutKeys("Esc", "mac")).toEqual(["Esc"]);
  });

  it("renders KbdGroup keys with explicit platform override and separator", () => {
    const { container } = render(
      <KbdGroup keys="Mod+K" platform="other" variant="subtle" size="md" separator="+" />
    );

    const kbds = container.querySelectorAll("kbd");
    expect(kbds).toHaveLength(2);
    expect(kbds[0]?.textContent).toBe("Ctrl");
    expect(kbds[1]?.textContent).toBe("K");
    expect(kbds[0]?.dataset.variant).toBe("subtle");
    expect(kbds[0]?.dataset.size).toBe("md");
    expect(screen.getByText("+")).toBeTruthy();
  });

  it("splits compact Mac symbol shortcuts in KbdGroup", () => {
    const { container } = render(<KbdGroup keys="⌘⇧P" platform="mac" />);

    const kbds = Array.from(container.querySelectorAll("kbd")).map((node) => node.textContent);
    expect(kbds).toEqual(["⌘", "⇧", "P"]);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Kbd>Esc</Kbd>
        <Kbd variant="subtle" size="md">
          Tab
        </Kbd>
        <KbdGroup keys="Mod+K" platform="mac" />
        <KbdGroup keys={["⌥", "F"]} platform="other" variant="inverse" />
      </div>
    );

    await expectNoA11yViolations(container);
  });
});
