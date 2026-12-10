import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { IconProvider, type IconComponentProps } from "../../config/icon-context";
import { enUS } from "../../config/locales";
import { expectNoA11yViolations } from "../../test/a11y";
import { Input } from "./input";

afterEach(() => {
  cleanup();
});

function CustomClose({ size = 16, ...props }: IconComponentProps) {
  return (
    <svg data-testid="custom-close" width={size} height={size} viewBox="0 0 16 16" {...props} />
  );
}

describe("Input", () => {
  it("renders a textbox with placeholder and default size", () => {
    render(<Input aria-label="Name" placeholder="Please enter" className="custom-class" />);

    const input = screen.getByRole("textbox", { name: "Name" });
    const root = input.parentElement?.parentElement;
    expect(input.getAttribute("placeholder")).toBe("Please enter");
    expect(root?.className).toContain("custom-class");
    expect(root?.getAttribute("data-size")).toBe("md");
    expect(root?.getAttribute("data-variant")).toBe("outline");
  });

  it("exposes data-slot, data-focused, and data-readonly attributes", () => {
    render(
      <div>
        <Input aria-label="Editable" defaultValue="Text" />
        <Input aria-label="Readonly" defaultValue="Text" readOnly />
      </div>
    );

    const editable = screen.getByRole("textbox", { name: "Editable" });
    const editableRoot = editable.parentElement?.parentElement;
    expect(editableRoot?.getAttribute("data-slot")).toBe("input");
    expect(editable.getAttribute("data-slot")).toBe("input-control");
    expect(editableRoot?.hasAttribute("data-focused")).toBe(false);
    expect(editableRoot?.hasAttribute("data-readonly")).toBe(false);

    fireEvent.focus(editable);
    expect(editableRoot?.hasAttribute("data-focused")).toBe(true);

    const readonly = screen.getByRole("textbox", { name: "Readonly" });
    const readonlyRoot = readonly.parentElement?.parentElement;
    expect(readonlyRoot?.getAttribute("data-slot")).toBe("input");
    expect(readonlyRoot?.hasAttribute("data-readonly")).toBe(true);
  });

  it("focuses the input when clicking the leading icon area", () => {
    render(
      <Input
        aria-label="Search"
        leadingIcon={<span data-testid="leading-icon">icon</span>}
        defaultValue="Query"
      />
    );

    const input = screen.getByRole("textbox", { name: "Search" });
    expect(document.activeElement).not.toBe(input);

    fireEvent.mouseDown(screen.getByTestId("leading-icon"));
    expect(document.activeElement).toBe(input);
  });

  it("inherits compact density from ConfigProvider", () => {
    render(
      <ConfigProvider density="compact">
        <Input aria-label="Compact" />
      </ConfigProvider>
    );

    expect(
      screen.getByRole("textbox", { name: "Compact" }).parentElement?.parentElement?.dataset.size
    ).toBe("sm");
  });

  it("forwards ref to the input element", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} aria-label="Ref" defaultValue="Text" />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.value).toBe("Text");
  });

  it("shows a clear button while focused and clears the value", () => {
    const onValueChange = vi.fn<(value: string, details: unknown) => void>();
    render(<Input aria-label="Keyword" defaultValue="Text" onValueChange={onValueChange} />);

    const input = screen.getByRole("textbox", { name: "Keyword" });
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();

    fireEvent.focus(input);
    fireEvent.click(screen.getByRole("button", { name: "清空" }));

    expect(onValueChange).toHaveBeenCalledWith("", expect.anything());
    expect((input as HTMLInputElement).value).toBe("");
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("uses the locale label for the clear button", () => {
    render(
      <ConfigProvider locale={enUS}>
        <Input aria-label="Keyword" defaultValue="Text" />
      </ConfigProvider>
    );

    fireEvent.focus(screen.getByRole("textbox", { name: "Keyword" }));
    expect(screen.getByRole("button", { name: "Clear" }).tagName).toBe("BUTTON");
  });

  it("hides the clear button when allowClear is false, disabled, or readOnly", () => {
    const { rerender } = render(
      <Input aria-label="Locked" defaultValue="Text" allowClear={false} />
    );
    fireEvent.focus(screen.getByRole("textbox", { name: "Locked" }));
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();

    rerender(<Input aria-label="Locked" defaultValue="Text" disabled />);
    const disabledInput = screen.getByRole("textbox", { name: "Locked" });
    expect(disabledInput.hasAttribute("disabled")).toBe(true);
    expect(disabledInput.parentElement?.parentElement?.hasAttribute("data-disabled")).toBe(true);
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();

    rerender(<Input aria-label="Locked" defaultValue="Text" readOnly />);
    fireEvent.focus(screen.getByRole("textbox", { name: "Locked" }));
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("marks invalid state and ignores aria-invalid false", () => {
    render(
      <div>
        <Input aria-label="Invalid" invalid />
        <Input aria-label="Bool false" aria-invalid={false} />
        <Input aria-label="String false" aria-invalid="false" />
      </div>
    );

    const invalid = screen.getByRole("textbox", { name: "Invalid" });
    expect(invalid.getAttribute("aria-invalid")).toBe("true");

    const boolFalse = screen.getByRole("textbox", { name: "Bool false" });
    expect(boolFalse.getAttribute("aria-invalid")).not.toBe("true");

    const stringFalse = screen.getByRole("textbox", { name: "String false" });
    expect(stringFalse.getAttribute("aria-invalid")).not.toBe("true");
  });

  it("renders a custom close icon from IconProvider", () => {
    render(
      <IconProvider icons={{ close: CustomClose }}>
        <Input aria-label="Custom clear" defaultValue="Text" />
      </IconProvider>
    );

    fireEvent.focus(screen.getByRole("textbox", { name: "Custom clear" }));
    expect(screen.getByTestId("custom-close")).toBeTruthy();
  });

  it("renders type=file without a textbox role", () => {
    const { container } = render(<Input aria-label="Upload" type="file" />);
    const input = container.querySelector('input[type="file"]');
    expect(input).toBeTruthy();
    expect(input?.getAttribute("aria-label")).toBe("Upload");
    expect(input?.getAttribute("data-slot")).toBe("input-control");
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("supports filled and borderless variants with data-variant", () => {
    render(
      <div>
        <Input aria-label="Filled field" variant="filled" />
        <Input aria-label="Borderless field" variant="borderless" />
      </div>
    );

    const filledRoot = screen.getByRole("textbox", { name: "Filled field" }).parentElement
      ?.parentElement;
    expect(filledRoot?.getAttribute("data-variant")).toBe("filled");
    expect(filledRoot?.className).toContain("bg-fill-normal");

    const borderlessRoot = screen.getByRole("textbox", { name: "Borderless field" }).parentElement
      ?.parentElement;
    expect(borderlessRoot?.getAttribute("data-variant")).toBe("borderless");
    expect(borderlessRoot?.className).toContain("bg-transparent");
    expect(borderlessRoot?.className).toContain("border-transparent");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Input aria-label="Name" placeholder="Please enter" />
        <Input aria-label="Filled" variant="filled" defaultValue="Text" />
        <Input aria-label="Borderless" variant="borderless" defaultValue="Text" />
        <Input aria-label="Disabled" defaultValue="Text" disabled />
        <Input aria-label="Readonly" defaultValue="Text" readOnly />
        <Input aria-label="Invalid" invalid defaultValue="Text" />
        <Input aria-label="Upload" type="file" />
      </div>
    );

    await expectNoA11yViolations(container);
  });
});
