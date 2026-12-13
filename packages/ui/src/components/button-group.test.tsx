import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";

import { Button } from "./button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
} from "./button-group";

afterEach(() => {
  cleanup();
});

function classesOf(element: Element) {
  return element.className.split(/\s+/);
}

function splitClasses(className: string) {
  return className.split(/\s+/);
}

describe("ButtonGroup compact structure", () => {
  it("overlaps one border instead of removing it", () => {
    const horizontal = splitClasses(buttonGroupVariants({ orientation: "horizontal" }));
    expect(horizontal).not.toContain("border-l-0");
    expect(
      horizontal.some(
        (className) => className.includes("*:not(:first-child)") && className.endsWith(":-ml-px")
      )
    ).toBe(true);

    const vertical = splitClasses(buttonGroupVariants({ orientation: "vertical" }));
    expect(vertical).not.toContain("border-t-0");
    expect(
      vertical.some(
        (className) => className.includes("*:not(:first-child)") && className.endsWith(":-mt-px")
      )
    ).toBe(true);
  });

  it("keeps the radius on the outer corners only", () => {
    const horizontal = splitClasses(buttonGroupVariants({ orientation: "horizontal" }));
    expect(horizontal.some((className) => className.endsWith(":rounded-r-md!"))).toBe(true);
    expect(horizontal).toContain("[&>[data-slot]~[data-slot]]:rounded-l-none");

    const vertical = splitClasses(buttonGroupVariants({ orientation: "vertical" }));
    expect(vertical).toContain("flex-col");
    expect(vertical.some((className) => className.endsWith(":rounded-b-md!"))).toBe(true);
    expect(vertical).toContain("[&>[data-slot]~[data-slot]]:rounded-t-none");
  });

  it("stacks hover above focus and active, and disabled below the rest", () => {
    const classes = splitClasses(buttonGroupVariants({ orientation: "horizontal" }));
    expect(classes).toEqual(
      expect.arrayContaining([
        "[&>*]:z-10",
        "[&>*:focus-visible]:z-30",
        "[&>*:active]:z-30",
        "[&>*:hover]:z-40",
        "[&>*:disabled]:z-0!",
      ])
    );
    expect(classes).toContain("[&>*]:relative");
    expect(
      classes.some((className) => className.includes("focus-visible") && className.includes("ring"))
    ).toBe(false);
  });

  it("adds a primary-hover seam only between two enabled solid buttons", () => {
    const horizontal = splitClasses(buttonGroupVariants({ orientation: "horizontal" }));
    const seam = horizontal.find((className) => className.endsWith(":border-r-primary-hover"));
    expect(seam).toBeDefined();
    expect(seam).toContain("button[data-slot=button][class~=bg-primary]");
    expect(seam).toContain(":not(:disabled)");
    expect(seam).toContain(":not(:focus-visible)");
    expect(seam).toContain(":has(+button[data-slot=button][class~=bg-primary]:not(:disabled))");
    expect(horizontal).not.toContain("[&>*:hover]:border-r-primary-hover");

    const vertical = splitClasses(buttonGroupVariants({ orientation: "vertical" }));
    expect(vertical.some((className) => className.endsWith(":border-b-primary-hover"))).toBe(true);
  });

  it("keeps the nested group gap and skips separators when collapsing borders", () => {
    const classes = splitClasses(buttonGroupVariants({ orientation: "horizontal" }));
    expect(classes).toContain("has-[>[data-slot=button-group]]:gap-2");
    const collapse = classes.find((className) => className.endsWith(":-ml-px"));
    expect(collapse).toContain(":not([data-slot=button-group])");
    expect(collapse).toContain(":not([data-slot=button-group-separator])");
  });

  it("still wraps input and select trigger children", () => {
    const classes = splitClasses(buttonGroupVariants({ orientation: "horizontal" }));
    expect(classes).toContain("[&>input]:flex-1");
    expect(classes).toContain("[&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit");
  });

  it("renders the group contract without changing the API", () => {
    render(
      <ButtonGroup>
        <Button>One</Button>
      </ButtonGroup>
    );
    const group = screen.getByRole("group");
    expect(group.getAttribute("data-slot")).toBe("button-group");
    expect(group.getAttribute("data-orientation")).toBeNull();

    cleanup();

    render(
      <ButtonGroup orientation="vertical">
        <Button>One</Button>
      </ButtonGroup>
    );
    expect(screen.getByRole("group").getAttribute("data-orientation")).toBe("vertical");
  });
});

describe("ButtonGroupText appearance", () => {
  it("drops the shadow and medium weight while keeping muted tokens", () => {
    render(<ButtonGroupText>Label</ButtonGroupText>);
    const classes = classesOf(screen.getByText("Label"));
    expect(classes).toEqual(
      expect.arrayContaining([
        "bg-fill-tertiary",
        "text-default",
        "border",
        "font-normal",
        "text-sm",
      ])
    );
    expect(classes).not.toContain("shadow-sm");
    expect(classes).not.toContain("font-medium");
  });
});

describe("ButtonGroupSeparator appearance", () => {
  it("covers the shared border without extra margins", () => {
    render(<ButtonGroupSeparator data-testid="separator" />);
    const classes = classesOf(screen.getByTestId("separator"));
    expect(classes).toEqual(
      expect.arrayContaining([
        "bg-fill-tertiary",
        "relative",
        "z-20!",
        "self-stretch",
        "data-vertical:-ml-px",
      ])
    );
    expect(classes).toContain("data-horizontal:-mt-px");
    expect(classes).not.toContain("data-vertical:my-px");
    expect(classes).not.toContain("data-horizontal:mx-px");
  });
});
