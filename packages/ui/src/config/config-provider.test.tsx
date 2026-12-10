import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { ConfigProvider, useShape, useTheme } from "./config-provider";
import { IconSlot, type IconComponentProps } from "./icon-context";
import { DEFAULT_THEME_PRESET, isThemePreset, resolveThemeCss, THEME_PRESET_ORDER } from "./theme";

function ThemeReader() {
  const theme = useTheme();
  return (
    <span data-testid="theme">{typeof theme === "string" ? theme : JSON.stringify(theme)}</span>
  );
}

function ShapeReader() {
  const shape = useShape();
  return <span data-testid="shape">{shape}</span>;
}

function SearchIconReader() {
  return <IconSlot name="search" data-testid="config-search-icon" />;
}

function CustomSearchIcon(props: IconComponentProps) {
  return <svg data-custom="config-search" {...props} />;
}

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("data-pp-theme");
  document.documentElement.removeAttribute("data-pp-shape");
  document.documentElement.style.removeProperty("--pp-accent");
  document.documentElement.style.removeProperty("--pp-icon-stroke-width");
});

describe("theme helpers", () => {
  it("validates theme presets accurately", () => {
    for (const preset of THEME_PRESET_ORDER) {
      expect(isThemePreset(preset)).toBe(true);
    }
    expect(isThemePreset("#FF5A00")).toBe(false);
    expect(isThemePreset({ light: "#111", dark: "#222" })).toBe(false);
    expect(isThemePreset(null)).toBe(false);
  });

  it("resolves single and light/dark CSS values", () => {
    expect(resolveThemeCss("business")).toBe("#6A35FF");
    expect(resolveThemeCss("fx")).toBe("light-dark(#1ACB2D, #40E252)");
    expect(resolveThemeCss("#FF5A00")).toBe("#FF5A00");
    expect(resolveThemeCss({ light: "#1ACB2D", dark: "#40E252" })).toBe(
      "light-dark(#1ACB2D, #40E252)"
    );
    expect(resolveThemeCss({ light: "#2D7FFB", dark: "#2D7FFB" })).toBe("#2D7FFB");
  });
});

describe("ConfigProvider theme", () => {
  it("defaults useTheme to business preset", () => {
    render(<ThemeReader />);
    expect(screen.getByTestId("theme").textContent).toBe(DEFAULT_THEME_PRESET);
  });

  it("syncs preset theme to documentElement data-pp-theme and restores on unmount", () => {
    document.documentElement.style.setProperty("--pp-accent", "#123456");

    const { unmount } = render(
      <ConfigProvider theme="fx">
        <ThemeReader />
      </ConfigProvider>
    );

    expect(document.documentElement.getAttribute("data-pp-theme")).toBe("fx");
    expect(document.documentElement.style.getPropertyValue("--pp-accent")).toBe("");
    expect(screen.getByTestId("theme").textContent).toBe("fx");

    unmount();

    expect(document.documentElement.getAttribute("data-pp-theme")).toBeNull();
    expect(document.documentElement.style.getPropertyValue("--pp-accent")).toBe("#123456");
  });

  it("syncs custom single color to documentElement --pp-accent", () => {
    document.documentElement.setAttribute("data-pp-theme", "business");

    const { unmount } = render(
      <ConfigProvider theme="#FF5A00">
        <ThemeReader />
      </ConfigProvider>
    );

    expect(document.documentElement.getAttribute("data-pp-theme")).toBeNull();
    expect(document.documentElement.style.getPropertyValue("--pp-accent")).toBe("#FF5A00");
    expect(screen.getByTestId("theme").textContent).toBe("#FF5A00");

    unmount();

    expect(document.documentElement.getAttribute("data-pp-theme")).toBe("business");
    expect(document.documentElement.style.getPropertyValue("--pp-accent")).toBe("");
  });

  it("syncs custom light/dark color pair to documentElement --pp-accent using light-dark()", () => {
    render(
      <ConfigProvider theme={{ light: "#1ACB2D", dark: "#40E252" }}>
        <ThemeReader />
      </ConfigProvider>
    );

    expect(document.documentElement.getAttribute("data-pp-theme")).toBeNull();
    expect(document.documentElement.style.getPropertyValue("--pp-accent")).toBe(
      "light-dark(#1ACB2D, #40E252)"
    );
    expect(screen.getByTestId("theme").textContent).toBe(
      JSON.stringify({ light: "#1ACB2D", dark: "#40E252" })
    );
  });

  it("applies theme only to local container when scoped is true", () => {
    const { container } = render(
      <div>
        <ConfigProvider theme="fx" scoped>
          <span data-testid="scoped-preset">FX</span>
        </ConfigProvider>
        <ConfigProvider theme={{ light: "#1ACB2D", dark: "#40E252" }} scoped>
          <span data-testid="scoped-pair">Pair</span>
        </ConfigProvider>
      </div>
    );

    expect(document.documentElement.getAttribute("data-pp-theme")).toBeNull();
    expect(document.documentElement.style.getPropertyValue("--pp-accent")).toBe("");

    const presetWrapper = screen.getByTestId("scoped-preset").parentElement;
    expect(presetWrapper?.getAttribute("data-pp-theme")).toBe("fx");
    expect(presetWrapper?.hasAttribute("data-pp-theme-scope")).toBe(true);

    const pairWrapper = screen.getByTestId("scoped-pair").parentElement;
    expect(pairWrapper?.getAttribute("data-pp-theme")).toBeNull();
    expect(pairWrapper?.hasAttribute("data-pp-theme-scope")).toBe(true);
    expect(pairWrapper?.style.getPropertyValue("--pp-accent")).toBe("light-dark(#1ACB2D, #40E252)");

    expect(container.querySelectorAll("[data-pp-theme-scope]")).toHaveLength(2);
  });
});

describe("ConfigProvider shape and icons", () => {
  it("defaults useShape to default", () => {
    render(<ShapeReader />);
    expect(screen.getByTestId("shape").textContent).toBe("default");
  });

  it("syncs shape to documentElement data-pp-shape and restores on unmount", () => {
    const { unmount } = render(
      <ConfigProvider shape="pill">
        <ShapeReader />
      </ConfigProvider>
    );

    expect(document.documentElement.getAttribute("data-pp-shape")).toBe("pill");
    expect(screen.getByTestId("shape").textContent).toBe("pill");

    unmount();

    expect(document.documentElement.getAttribute("data-pp-shape")).toBeNull();
  });

  it("removes data-pp-shape when shape is default", () => {
    document.documentElement.setAttribute("data-pp-shape", "sharp");

    const { unmount } = render(
      <ConfigProvider shape="default">
        <ShapeReader />
      </ConfigProvider>
    );

    expect(document.documentElement.getAttribute("data-pp-shape")).toBeNull();
    expect(screen.getByTestId("shape").textContent).toBe("default");

    unmount();

    expect(document.documentElement.getAttribute("data-pp-shape")).toBe("sharp");
  });

  it("applies shape only to local container when scoped is true", () => {
    render(
      <div>
        <ConfigProvider shape="sharp" scoped>
          <span data-testid="scoped-sharp">Sharp</span>
        </ConfigProvider>
        <ConfigProvider shape="default" scoped>
          <span data-testid="scoped-default">Default</span>
        </ConfigProvider>
      </div>
    );

    expect(document.documentElement.getAttribute("data-pp-shape")).toBeNull();
    expect(screen.getByTestId("scoped-sharp").parentElement?.getAttribute("data-pp-shape")).toBe(
      "sharp"
    );
    expect(
      screen.getByTestId("scoped-default").parentElement?.getAttribute("data-pp-shape")
    ).toBeNull();
  });

  it("provides custom icon overrides through ConfigProvider icons prop", () => {
    render(
      <ConfigProvider icons={{ search: CustomSearchIcon }}>
        <SearchIconReader />
      </ConfigProvider>
    );

    expect(screen.getByTestId("config-search-icon").getAttribute("data-custom")).toBe(
      "config-search"
    );
  });

  it("syncs iconStrokeWidth to CSS variable and descendant icons", () => {
    const { unmount } = render(
      <ConfigProvider iconStrokeWidth={1.75}>
        <SearchIconReader />
      </ConfigProvider>
    );

    expect(document.documentElement.style.getPropertyValue("--pp-icon-stroke-width")).toBe("1.75");
    expect(screen.getByTestId("config-search-icon").getAttribute("stroke-width")).toBe("1.75");

    unmount();

    expect(document.documentElement.style.getPropertyValue("--pp-icon-stroke-width")).toBe("");
  });
});
