import { createRef } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { Elevated, MAX_SURFACE_LEVEL, SurfaceProvider, useSurface } from "./surface";

function SurfaceReader({ testId = "level" }: { testId?: string }) {
  const level = useSurface();
  return <span data-testid={testId}>{level}</span>;
}

afterEach(() => {
  cleanup();
});

describe("SurfaceProvider and useSurface", () => {
  it("defaults to level 0 when no provider is present", () => {
    render(<SurfaceReader />);
    expect(screen.getByTestId("level").textContent).toBe("0");
  });

  it("clamps provided level to 0..MAX_SURFACE_LEVEL", () => {
    render(
      <div>
        <SurfaceProvider level={-3}>
          <SurfaceReader testId="low" />
        </SurfaceProvider>
        <SurfaceProvider level={99}>
          <SurfaceReader testId="high" />
        </SurfaceProvider>
      </div>
    );

    expect(screen.getByTestId("low").textContent).toBe("0");
    expect(screen.getByTestId("high").textContent).toBe(String(MAX_SURFACE_LEVEL));
  });
});

describe("Elevated", () => {
  it("increments surface level across nested Elevated containers and propagates context", () => {
    render(
      <Elevated data-testid="lvl-1">
        <SurfaceReader testId="inside-1" />
        <Elevated data-testid="lvl-2">
          <SurfaceReader testId="inside-2" />
          <Elevated data-testid="lvl-3" offset={2}>
            <SurfaceReader testId="inside-3" />
          </Elevated>
        </Elevated>
      </Elevated>
    );

    const lvl1 = screen.getByTestId("lvl-1");
    const lvl2 = screen.getByTestId("lvl-2");
    const lvl3 = screen.getByTestId("lvl-3");

    expect(lvl1.getAttribute("data-surface-level")).toBe("1");
    expect(lvl1.className).toContain("bg-surface-1");
    expect(lvl1.className).toContain("shadow-pp-xs");
    expect(screen.getByTestId("inside-1").textContent).toBe("1");

    expect(lvl2.getAttribute("data-surface-level")).toBe("2");
    expect(lvl2.className).toContain("bg-surface-2");
    expect(lvl2.className).toContain("shadow-pp-sm");
    expect(screen.getByTestId("inside-2").textContent).toBe("2");

    expect(lvl3.getAttribute("data-surface-level")).toBe("4");
    expect(lvl3.className).toContain("bg-surface-4");
    expect(lvl3.className).toContain("shadow-pp-lg");
    expect(screen.getByTestId("inside-3").textContent).toBe("4");
  });

  it("caps nested surface levels at MAX_SURFACE_LEVEL and respects custom maxLevel", () => {
    render(
      <SurfaceProvider level={3}>
        <Elevated data-testid="clamped-default" offset={5}>
          <SurfaceReader testId="clamped-default-level" />
        </Elevated>
        <Elevated data-testid="clamped-custom" offset={5} maxLevel={2}>
          <SurfaceReader testId="clamped-custom-level" />
        </Elevated>
      </SurfaceProvider>
    );

    expect(screen.getByTestId("clamped-default").getAttribute("data-surface-level")).toBe(
      String(MAX_SURFACE_LEVEL)
    );
    expect(screen.getByTestId("clamped-default-level").textContent).toBe(String(MAX_SURFACE_LEVEL));

    expect(screen.getByTestId("clamped-custom").getAttribute("data-surface-level")).toBe("2");
    expect(screen.getByTestId("clamped-custom-level").textContent).toBe("2");
  });

  it("supports shadowLevel override without changing surface background level", () => {
    render(
      <SurfaceProvider level={2}>
        <Elevated data-testid="shadow-override" offset={2} shadowLevel="sm">
          content
        </Elevated>
        <Elevated data-testid="shadow-none" offset={1} shadowLevel="none">
          flat
        </Elevated>
      </SurfaceProvider>
    );

    const overrideEl = screen.getByTestId("shadow-override");
    expect(overrideEl.getAttribute("data-surface-level")).toBe("4");
    expect(overrideEl.getAttribute("data-shadow-level")).toBe("sm");
    expect(overrideEl.className).toContain("bg-surface-4");
    expect(overrideEl.className).toContain("shadow-pp-sm");
    expect(overrideEl.className).not.toContain("shadow-pp-lg");

    const flatEl = screen.getByTestId("shadow-none");
    expect(flatEl.getAttribute("data-surface-level")).toBe("3");
    expect(flatEl.getAttribute("data-shadow-level")).toBe("none");
    expect(flatEl.className).toContain("bg-surface-3");
    expect(flatEl.className).toContain("shadow-none");
  });

  it("forwards ref and custom className", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Elevated ref={ref} data-testid="ref-el" className="rounded-pp-md">
        hello
      </Elevated>
    );

    expect(ref.current).toBe(screen.getByTestId("ref-el"));
    expect(ref.current?.className).toContain("rounded-pp-md");
  });
});
