import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";

import { Button, buttonVariants } from "./button";

afterEach(() => {
  cleanup();
});

function classesOf(element: Element) {
  return element.className.split(/\s+/);
}

function splitClasses(className: string) {
  return className.split(/\s+/);
}

describe("Button appearance contract", () => {
  it("uses a regular weight and transitions only color-related properties", () => {
    const classes = splitClasses(buttonVariants());
    expect(classes).toContain("font-normal");
    expect(classes).not.toContain("font-medium");
    expect(classes).toContain(
      "transition-[color,background-color,border-color,box-shadow,opacity]"
    );
    expect(classes).not.toContain("transition-all");
  });

  it("does not shift the button when pressed", () => {
    expect(splitClasses(buttonVariants({ variant: "default" }))).not.toContain("translate-y-px");
  });

  it("maps solid to opaque hover/active levels and a muted disabled surface", () => {
    const classes = classesOf(render(<Button>Save</Button>).getByRole("button"));
    expect(classes).toEqual(expect.arrayContaining(["bg-primary", "text-primary-foreground"]));
    expect(classes).toEqual(
      expect.arrayContaining(["hover:bg-primary-hover", "active:bg-primary-active"])
    );
    expect(classes).not.toContain("hover:bg-primary/80");
    expect(classes).toEqual(
      expect.arrayContaining(["disabled:bg-muted", "disabled:border-border"])
    );
  });

  it("keeps the outlined background and only moves border/text color on hover and active", () => {
    const classes = classesOf(
      render(<Button variant="outline">Cancel</Button>).getByRole("button")
    );
    expect(classes).toEqual(expect.arrayContaining(["bg-background", "border-border"]));
    expect(classes).toEqual(
      expect.arrayContaining([
        "hover:border-primary-hover",
        "hover:text-primary-hover",
        "active:border-primary-active",
        "active:text-primary-active",
      ])
    );
    expect(classes).not.toContain("hover:bg-muted");
    expect(classes).not.toContain("shadow-xs");
    expect(classes).not.toContain("dark:bg-input/30");
    expect(classes).not.toContain("aria-expanded:bg-muted");
    expect(splitClasses(buttonVariants({ variant: "outline" }))).not.toContain(
      "border-transparent"
    );
  });

  it("deepens the filled and text surfaces without changing their text color", () => {
    const secondary = classesOf(
      render(<Button variant="secondary">More</Button>).getByRole("button", { name: "More" })
    );
    expect(secondary).toEqual(
      expect.arrayContaining([
        "hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
        "active:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_10%)]",
      ])
    );
    expect(secondary).not.toContain("hover:text-foreground");

    const ghost = classesOf(
      render(<Button variant="ghost">Text</Button>).getByRole("button", { name: "Text" })
    );
    expect(ghost).toEqual(expect.arrayContaining(["hover:bg-muted", "active:bg-muted"]));
    expect(ghost).not.toContain("aria-expanded:bg-muted");
  });

  it("keeps the subtle danger surface and adds an active step", () => {
    const classes = classesOf(
      render(<Button variant="destructive">Delete</Button>).getByRole("button")
    );
    expect(classes).toEqual(
      expect.arrayContaining([
        "bg-destructive-subtle",
        "text-destructive",
        "hover:bg-[color-mix(in_oklch,var(--destructive-subtle),var(--destructive)_10%)]",
        "active:bg-[color-mix(in_oklch,var(--destructive-subtle),var(--destructive)_18%)]",
      ])
    );
    expect(classes).not.toContain("bg-destructive/10");
  });

  it("renders links without underline or background and only changes text color", () => {
    const classes = classesOf(render(<Button variant="link">Open</Button>).getByRole("button"));
    expect(classes).toEqual(expect.arrayContaining(["text-primary", "hover:text-primary-hover"]));
    expect(classes).toContain("active:text-primary-active");
    expect(classes).not.toContain("hover:underline");
    expect(classes).not.toContain("underline-offset-4");
  });

  it("uses muted tokens instead of opacity when disabled", () => {
    const button = render(<Button disabled>Save</Button>).getByRole("button");
    const classes = classesOf(button);
    expect(button.hasAttribute("disabled")).toBe(true);
    expect(classes).toEqual(
      expect.arrayContaining([
        "disabled:bg-muted",
        "disabled:text-muted-foreground",
        "disabled:cursor-not-allowed",
      ])
    );
    expect(classes).not.toContain("disabled:opacity-50");
    expect(classes).not.toContain("disabled:pointer-events-none");
  });

  it("applies the disabled surface while loading and keeps the spinner and label", () => {
    render(
      <Button loading>
        <span data-testid="icon" data-icon="inline-start" />
        Save
      </Button>
    );
    const button = screen.getByRole("button");
    const classes = classesOf(button);
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.getAttribute("data-loading")).toBe("");
    expect(classes).toEqual(
      expect.arrayContaining([
        "aria-disabled:bg-muted",
        "aria-disabled:text-muted-foreground",
        "aria-disabled:cursor-not-allowed",
      ])
    );
    expect(screen.getByText("Save")).toBeDefined();
    expect(button.querySelector("svg.animate-spin")).not.toBeNull();
  });

  it("keeps size padding, icon gap and square icon-only sizing", () => {
    const regular = classesOf(
      render(<Button size="sm">Small</Button>).getByRole("button", { name: "Small" })
    );
    expect(regular).toEqual(expect.arrayContaining(["h-control-sm", "gap-1", "px-2.5"]));

    const iconOnly = classesOf(
      render(
        <Button size="md" aria-label="Add">
          <svg />
        </Button>
      ).getByRole("button", { name: "Add" })
    );
    expect(iconOnly).toEqual(expect.arrayContaining(["size-control-md", "px-0"]));
  });

  it("strips link navigation while disabled", () => {
    const { container } = render(
      <Button
        variant="link"
        nativeButton={false}
        disabled
        render={<a href="#docs" aria-label="Open docs" />}
      >
        Open docs
      </Button>
    );
    const link = container.querySelector("a");
    expect(link).not.toBeNull();
    expect(link?.hasAttribute("href")).toBe(false);
    expect(link?.getAttribute("aria-disabled")).toBe("true");
  });
});
