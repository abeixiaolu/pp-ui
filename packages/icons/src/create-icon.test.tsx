import { createRef } from "react";
import { render } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vite-plus/test";
import { createIcon } from "./index";
import { ICONS_META } from "./meta";
import { AlertCircleIcon, ArrowLeftIcon, ChevronDownIcon } from "./index";

const AddIcon = createIcon({
  name: "AddIcon",
  viewBox: "0 0 16 16",
  category: "outline",
  attrs: {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "0.833",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  },
  nodes: [["path", { d: "M8 3v10M3 8h10" }]],
});

const SelectedIcon = createIcon({
  name: "SelectedIcon",
  viewBox: "0 0 16 16",
  category: "outline",
  attrs: {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "0.833",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  },
  nodes: [["path", { d: "M3 8.25 6.25 11.5 13 4.5" }]],
});

describe("@palmpay/icons", () => {
  it("renders outline icons with source stroke attributes and decorative a11y attributes", () => {
    const { container } = render(<AddIcon />);
    const svg = container.querySelector("svg");

    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("viewBox")).toBe("0 0 16 16");
    expect(svg?.getAttribute("width")).toBe("16");
    expect(svg?.getAttribute("height")).toBe("16");
    expect(svg?.getAttribute("fill")).toBe("none");
    expect(svg?.getAttribute("stroke")).toBe("currentColor");
    expect(svg?.getAttribute("stroke-width")).toBe("0.833");
    expect(svg?.getAttribute("stroke-linecap")).toBe("round");
    expect(svg?.getAttribute("stroke-linejoin")).toBe("round");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.getAttribute("role")).toBeNull();
    expect(svg?.getAttribute("data-icon")).toBe("AddIcon");
    expect(svg?.getAttribute("data-category")).toBe("outline");
  });

  it("keeps source strokeWidth and ignores caller stroke overrides", () => {
    const SampleFillIcon = createIcon({
      name: "SampleFillIcon",
      viewBox: "0 0 16 16",
      category: "filled",
      nodes: [["path", { d: "M2 2h12v12H2z" }]],
    });

    const { container } = render(
      <>
        <SelectedIcon data-testid="source-stroke" />
        <SelectedIcon
          data-testid="ignored-stroke"
          {...({ strokeWidth: 2.25, absoluteStrokeWidth: true } as object)}
        />
        <SampleFillIcon data-testid="filled" />
      </>
    );

    const sourceStroke = container.querySelector('[data-testid="source-stroke"]');
    const ignoredStroke = container.querySelector('[data-testid="ignored-stroke"]');
    const filled = container.querySelector('[data-testid="filled"]');

    expect(sourceStroke?.getAttribute("stroke-width")).toBe("0.833");
    expect(ignoredStroke?.getAttribute("stroke-width")).toBe("0.833");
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
      viewBox: "0 0 16 16",
      category: "filled",
      nodes: [
        ["path", { d: "M1 2h14v12H1z" }],
        ["path", { d: "M4 5l4 3.5L12 5", fill: "#ffffff" }],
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
      viewBox: "0 0 16 16",
      category: "colored",
      scopedIds: true,
      nodes: [
        ["defs", {}, [["clipPath", { id: "clip" }, [["rect", { width: 16, height: 16, rx: 8 }]]]]],
        [
          "g",
          { clipPath: "url(#clip)" },
          [
            ["rect", { width: 5.333, height: 16, fill: "#008751" }],
            ["rect", { x: 5.333, width: 5.334, height: 16, fill: "#ffffff" }],
            ["rect", { x: 10.667, width: 5.333, height: 16, fill: "#008751" }],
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
    expect(ICONS_META).toHaveLength(47);
    expect(ICONS_META.every((item) => item.viewBox === "0 0 16 16")).toBe(true);
    expect(ICONS_META.filter((item) => item.category === "outline")).toHaveLength(43);
    expect(ICONS_META.filter((item) => item.category === "filled")).toHaveLength(4);
    expect(ICONS_META.map((item) => item.name)).toEqual(
      ICONS_META.map((item) => item.name).toSorted((a, b) => a.localeCompare(b))
    );
    expect(ICONS_META.some((item) => item.name === "SearchIcon" && item.slug === "search")).toBe(
      true
    );
    expect(ICONS_META.some((item) => item.name === "BoltIcon" && item.slug === "bolt")).toBe(true);
    expect(
      ICONS_META.some((item) => item.name === "CodeChevronsIcon" && item.slug === "code-chevrons")
    ).toBe(true);
    expect(
      ICONS_META.some(
        (item) =>
          item.name === "InfoFillIcon" && item.slug === "info" && item.category === "filled"
      )
    ).toBe(true);
  });

  it("keeps generated outline icons aligned with source viewBox, stroke, and direction", () => {
    const { container } = render(
      <>
        <AlertCircleIcon data-testid="alert" />
        <ChevronDownIcon data-testid="chevron-down" />
        <ArrowLeftIcon data-testid="arrow-left" />
      </>
    );

    const alert = container.querySelector('[data-testid="alert"]');
    const chevron = container.querySelector('[data-testid="chevron-down"]');
    const arrow = container.querySelector('[data-testid="arrow-left"]');

    expect(alert?.getAttribute("viewBox")).toBe("0 0 16 16");
    expect(alert?.getAttribute("stroke-width")).toBe("0.833");
    expect(alert?.innerHTML.includes("scale(1.5)")).toBe(false);

    expect(chevron?.querySelector("g")?.getAttribute("transform")).toBe("rotate(90 8 8)");
    expect(arrow?.querySelector("g")?.getAttribute("transform")).toBe("rotate(180 8 8)");
  });
});
