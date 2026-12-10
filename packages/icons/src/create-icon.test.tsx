import { createRef } from "react";
import { render } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vite-plus/test";
import { createIcon, IconConfigProvider } from "./index";
import { ICONS_META } from "./meta";

const AddIcon = createIcon({
  name: "AddIcon",
  viewBox: "0 0 24 24",
  category: "outline",
  nodes: [["path", { d: "M12 4.5v15M4.5 12h15" }]],
});

const SelectedIcon = createIcon({
  name: "SelectedIcon",
  viewBox: "0 0 24 24",
  category: "outline",
  nodes: [["path", { d: "M4.5 12.25 9.25 17 19.5 6.75" }]],
});

describe("@palmpay/icons", () => {
  it("renders outline icons with default size, stroke attributes, and decorative a11y attributes", () => {
    const { container } = render(<AddIcon />);
    const svg = container.querySelector("svg");

    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("viewBox")).toBe("0 0 24 24");
    expect(svg?.getAttribute("width")).toBe("1em");
    expect(svg?.getAttribute("height")).toBe("1em");
    expect(svg?.getAttribute("fill")).toBe("none");
    expect(svg?.getAttribute("stroke")).toBe("currentColor");
    expect(svg?.getAttribute("stroke-width")).toBe("1.5");
    expect(svg?.getAttribute("stroke-linecap")).toBe("round");
    expect(svg?.getAttribute("stroke-linejoin")).toBe("round");
    expect(svg?.getAttribute("data-stroke-override")).toBeNull();
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.getAttribute("role")).toBeNull();
    expect(svg?.getAttribute("data-icon")).toBe("AddIcon");
    expect(svg?.getAttribute("data-category")).toBe("outline");
  });

  it("supports custom strokeWidth, absoluteStrokeWidth, and IconConfigProvider", () => {
    const SampleFillIcon = createIcon({
      name: "SampleFillIcon",
      viewBox: "0 0 24 24",
      category: "filled",
      nodes: [["path", { d: "M4 4h16v16H4z" }]],
    });

    const { container } = render(
      <IconConfigProvider strokeWidth={1.75}>
        <SelectedIcon data-testid="inherited" />
        <SelectedIcon data-testid="overridden" strokeWidth={2.25} />
        <SelectedIcon data-testid="absolute" size={48} strokeWidth={1.5} absoluteStrokeWidth />
        <SampleFillIcon data-testid="filled" />
      </IconConfigProvider>
    );

    const inherited = container.querySelector('[data-testid="inherited"]');
    const overridden = container.querySelector('[data-testid="overridden"]');
    const absolute = container.querySelector('[data-testid="absolute"]');
    const filled = container.querySelector('[data-testid="filled"]');

    expect(inherited?.getAttribute("stroke-width")).toBe("1.75");
    expect(inherited?.getAttribute("data-stroke-override")).toBe("");
    expect(overridden?.getAttribute("stroke-width")).toBe("2.25");
    expect(overridden?.getAttribute("data-stroke-override")).toBe("");
    expect(absolute?.getAttribute("stroke-width")).toBe("0.75");
    expect(filled?.getAttribute("fill")).toBe("currentColor");
    expect(filled?.getAttribute("stroke-width")).toBeNull();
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
    const CutoutFillIcon = createIcon({
      name: "CutoutFillIcon",
      viewBox: "0 0 24 24",
      category: "filled",
      nodes: [
        ["path", { d: "M2 4h20v16H2z" }],
        ["path", { d: "M6 8l6 5 6-5", fill: "#ffffff" }],
      ],
    });
    const { container } = render(<CutoutFillIcon />);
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
    expect(ICONS_META).toHaveLength(43);
    expect(ICONS_META.every((item) => item.viewBox === "0 0 24 24")).toBe(true);
    expect(ICONS_META.every((item) => item.category === "outline")).toBe(true);
    expect(ICONS_META.map((item) => item.slug)).toEqual(
      [...ICONS_META.map((item) => item.slug)].sort((a, b) => a.localeCompare(b))
    );
    expect(ICONS_META.some((item) => item.name === "SearchIcon" && item.slug === "search")).toBe(
      true
    );
    expect(ICONS_META.some((item) => item.name === "BoltIcon" && item.slug === "bolt")).toBe(true);
    expect(
      ICONS_META.some((item) => item.name === "CodeChevronsIcon" && item.slug === "code-chevrons")
    ).toBe(true);
  });
});
