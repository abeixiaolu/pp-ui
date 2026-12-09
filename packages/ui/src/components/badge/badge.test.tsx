import { createRef } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import { Badge, type BadgeSize, type BadgeTone, type BadgeVariant } from "./badge";

afterEach(() => {
  cleanup();
});

const VARIANTS: readonly BadgeVariant[] = ["subtle", "solid", "outline", "dot"];
const TONES: readonly BadgeTone[] = ["neutral", "primary", "success", "warning", "error", "info"];
const SIZES: readonly BadgeSize[] = ["sm", "md"];

describe("Badge", () => {
  it("renders a span element with default variant, tone, size, ref, and className", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Badge ref={ref} className="custom-badge">
        Active
      </Badge>
    );

    const badge = screen.getByText("Active");
    expect(badge.tagName).toBe("SPAN");
    expect(ref.current).toBe(badge);
    expect(badge.dataset.slot).toBe("badge");
    expect(badge.dataset.variant).toBe("subtle");
    expect(badge.dataset.tone).toBe("neutral");
    expect(badge.dataset.size).toBe("sm");
    expect(badge.className).toContain("custom-badge");
    expect(badge.className).toContain("tabular-nums");
  });

  it("applies all variant and tone combinations with dot indicator only for dot variant", () => {
    const { container } = render(
      <div>
        {VARIANTS.map((variant) =>
          TONES.map((tone) => (
            <Badge key={`${variant}-${tone}`} variant={variant} tone={tone}>
              {`${variant}-${tone}`}
            </Badge>
          ))
        )}
      </div>
    );

    for (const variant of VARIANTS) {
      for (const tone of TONES) {
        const node = screen.getByText(`${variant}-${tone}`);
        expect(node.dataset.variant).toBe(variant);
        expect(node.dataset.tone).toBe(tone);
        const dot = node.querySelector('[data-slot="badge-dot"]');
        expect(dot !== null).toBe(variant === "dot");
        expect(dot?.getAttribute("aria-hidden") ?? null).toBe(variant === "dot" ? "true" : null);
      }
    }

    expect(container.querySelectorAll('[data-slot="badge"]')).toHaveLength(
      VARIANTS.length * TONES.length
    );
  });

  it("supports sm and md sizes and respects ConfigProvider density", () => {
    render(
      <div>
        {SIZES.map((size) => (
          <Badge key={size} size={size}>
            {`size-${size}`}
          </Badge>
        ))}
        <ConfigProvider density="compact">
          <Badge>compact-default</Badge>
        </ConfigProvider>
      </div>
    );

    expect(screen.getByText("size-sm").dataset.size).toBe("sm");
    expect(screen.getByText("size-md").dataset.size).toBe("md");
    expect(screen.getByText("compact-default").dataset.size).toBe("sm");
  });

  it("renders optional leading icon with aria-hidden", () => {
    render(
      <Badge tone="success" icon={<svg data-testid="badge-svg" />}>
        Verified
      </Badge>
    );

    const badge = screen.getByText("Verified");
    const iconWrapper = badge.querySelector('[data-slot="badge-icon"]');
    expect(iconWrapper).not.toBeNull();
    expect(iconWrapper?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByTestId("badge-svg")).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Badge>Neutral</Badge>
        <Badge variant="subtle" tone="primary">
          Primary
        </Badge>
        <Badge variant="solid" tone="success" size="md">
          99+
        </Badge>
        <Badge variant="outline" tone="warning">
          Pending
        </Badge>
        <Badge variant="dot" tone="error">
          Failed
        </Badge>
        <Badge variant="subtle" tone="info" icon={<svg />}>
          Info
        </Badge>
      </div>
    );

    await expectNoA11yViolations(container);
  });
});
