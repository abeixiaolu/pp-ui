import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import {
  defaultIcons,
  IconProvider,
  IconSlot,
  useIcons,
  type IconComponentProps,
  type IconName,
} from "./icon-context";

const ALL_ICON_NAMES: IconName[] = [
  "search",
  "check",
  "chevron-down",
  "chevron-up",
  "chevron-left",
  "chevron-right",
  "close",
  "more-horizontal",
  "minus",
  "spinner",
  "info",
  "success",
  "warning",
  "error",
  "sidebar-left",
];

function IconSample({ name, testId }: { name: IconName; testId: string }) {
  return <IconSlot name={name} data-testid={testId} size={20} strokeWidth={2} />;
}

function CustomSearch({ size = 16, className, ...props }: IconComponentProps) {
  return (
    <svg data-custom="search" width={size} height={size} className={className} {...props}>
      <rect width="16" height="16" />
    </svg>
  );
}

function CustomClose({ size = 16, className, ...props }: IconComponentProps) {
  return (
    <svg data-custom="close" width={size} height={size} className={className} {...props}>
      <circle cx="8" cy="8" r="6" />
    </svg>
  );
}

afterEach(() => {
  cleanup();
});

describe("IconProvider and useIcon", () => {
  it("renders lightweight default SVGs for all named slots without a provider", () => {
    render(
      <div>
        {ALL_ICON_NAMES.map((name) => (
          <IconSample key={name} name={name} testId={`icon-${name}`} />
        ))}
      </div>
    );

    for (const name of ALL_ICON_NAMES) {
      const el = screen.getByTestId(`icon-${name}`);
      expect(el.tagName.toLowerCase()).toBe("svg");
      expect(el.getAttribute("width")).toBe("20");
      expect(el.getAttribute("height")).toBe("20");
      expect(el.getAttribute("aria-hidden")).toBe("true");
    }
  });

  it("overrides specified icon slots and keeps defaults for the rest", () => {
    render(
      <IconProvider icons={{ search: CustomSearch }}>
        <IconSample name="search" testId="search" />
        <IconSample name="check" testId="check" />
      </IconProvider>
    );

    expect(screen.getByTestId("search").getAttribute("data-custom")).toBe("search");
    expect(screen.getByTestId("check").getAttribute("data-custom")).toBeNull();
  });

  it("inherits parent overrides in nested IconProvider", () => {
    function MapCheck() {
      const icons = useIcons();
      return (
        <span data-testid="same-default">
          {String(
            icons.check === defaultIcons.check &&
              icons.search === CustomSearch &&
              icons.close === CustomClose
          )}
        </span>
      );
    }

    render(
      <IconProvider icons={{ search: CustomSearch }}>
        <IconProvider icons={{ close: CustomClose }}>
          <IconSample name="search" testId="nested-search" />
          <IconSample name="close" testId="nested-close" />
          <IconSample name="info" testId="nested-info" />
          <MapCheck />
        </IconProvider>
      </IconProvider>
    );

    expect(screen.getByTestId("nested-search").getAttribute("data-custom")).toBe("search");
    expect(screen.getByTestId("nested-close").getAttribute("data-custom")).toBe("close");
    expect(screen.getByTestId("nested-info").getAttribute("data-custom")).toBeNull();
    expect(screen.getByTestId("same-default").textContent).toBe("true");
  });

  it("propagates strokeWidth from IconProvider to IconSlot", () => {
    render(
      <IconProvider strokeWidth={2}>
        <IconSlot name="check" data-testid="provider-check" />
        <IconSlot name="check" data-testid="override-check" strokeWidth={1.25} />
      </IconProvider>
    );

    expect(screen.getByTestId("provider-check").getAttribute("stroke-width")).toBe("2");
    expect(screen.getByTestId("override-check").getAttribute("stroke-width")).toBe("1.25");
  });
});
