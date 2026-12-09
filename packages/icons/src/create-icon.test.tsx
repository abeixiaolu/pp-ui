import { createRef } from "react";
import { render } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vite-plus/test";
import { AddIcon, createIcon, EmailFillIcon } from "./index";
import { ICONS_META } from "./meta";

describe("@palmpay/icons", () => {
  it("renders outline icons with default size, currentColor, and decorative a11y attributes", () => {
    const { container } = render(<AddIcon />);
    const svg = container.querySelector("svg");

    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("viewBox")).toBe("0 0 24 24");
    expect(svg?.getAttribute("width")).toBe("1em");
    expect(svg?.getAttribute("height")).toBe("1em");
    expect(svg?.getAttribute("fill")).toBe("currentColor");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.getAttribute("role")).toBeNull();
    expect(svg?.getAttribute("data-icon")).toBe("AddIcon");
    expect(svg?.getAttribute("data-category")).toBe("outline");
  });

  it("supports custom size, color, className, and ref forwarding", () => {
    const ref = createRef<SVGSVGElement>();
    const { container } = render(
      <AddIcon ref={ref} size={24} color="#6b32f6" className="text-primary" />
    );
    const svg = container.querySelector("svg");

    expect(ref.current).toBe(svg);
    expect(svg?.getAttribute("width")).toBe("24");
    expect(svg?.getAttribute("height")).toBe("24");
    expect(svg?.getAttribute("color")).toBe("#6b32f6");
    expect(svg?.getAttribute("class")).toContain("text-primary");
  });

  it("preserves white cutout paths in filled icons", () => {
    const { container } = render(<EmailFillIcon />);
    const paths = container.querySelectorAll("path");

    expect(paths.length).toBeGreaterThan(1);
    expect(paths[0]?.getAttribute("fill")).toBeNull();
    expect(paths[1]?.getAttribute("fill")).toBe("#ffffff");
  });

  it("renders accessible title and role='img' when title is provided", async () => {
    const { container, getByRole } = render(<AddIcon title="Add item" />);
    const svg = getByRole("img", { name: "Add item" });

    expect(svg.getAttribute("aria-hidden")).toBeNull();
    expect(svg.querySelector("title")?.textContent).toBe("Add item");

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toHaveLength(0);
  });

  it("preserves multi-color palettes and scopes internal ids per instance", () => {
    const FlagSampleIcon = createIcon({
      name: "FlagSampleIcon",
      viewBox: "0 0 24 24",
      category: "colored",
      scopedIds: true,
      nodes: [
        ["defs", {}, [["clipPath", { id: "clip" }, [["rect", { width: 24, height: 24, rx: 12 }]]]]],
        [
          "g",
          { clipPath: "url(#clip)" },
          [
            ["rect", { width: 8, height: 24, fill: "#008751" }],
            ["rect", { x: 8, width: 8, height: 24, fill: "#ffffff" }],
            ["rect", { x: 16, width: 8, height: 24, fill: "#008751" }],
          ],
        ],
      ],
    });

    const { container } = render(
      <>
        <FlagSampleIcon />
        <FlagSampleIcon />
      </>
    );

    const clipPaths = container.querySelectorAll("clipPath");
    const groups = container.querySelectorAll("g");
    const svgs = container.querySelectorAll("svg");

    expect(svgs[0]?.getAttribute("fill")).toBe("none");
    expect(clipPaths).toHaveLength(2);
    expect(clipPaths[0]?.id).not.toBe(clipPaths[1]?.id);
    expect(groups[0]?.getAttribute("clip-path")).toBe(`url(#${clipPaths[0]?.id})`);
    expect(groups[1]?.getAttribute("clip-path")).toBe(`url(#${clipPaths[1]?.id})`);
  });

  it("exports metadata matching all generated icons", () => {
    expect(ICONS_META.length).toBe(64);
    expect(ICONS_META.every((item) => item.viewBox === "0 0 24 24")).toBe(true);
    expect(
      ICONS_META.some((item) => item.name === "SearchIcon" && item.category === "outline")
    ).toBe(true);
    expect(
      ICONS_META.some((item) => item.name === "SuccessIcon" && item.category === "outline")
    ).toBe(true);
    expect(
      ICONS_META.some((item) => item.name === "ErrorIcon" && item.category === "outline")
    ).toBe(true);
    expect(
      ICONS_META.some((item) => item.name === "LoadingIcon" && item.category === "outline")
    ).toBe(true);
    expect(ICONS_META.some((item) => item.name === "AddIcon" && item.category === "outline")).toBe(
      true
    );
    expect(
      ICONS_META.some((item) => item.name === "EmailFillIcon" && item.category === "filled")
    ).toBe(true);
  });
});
