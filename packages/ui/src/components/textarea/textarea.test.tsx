import { createRef } from "react";
import { Field } from "@base-ui/react/field";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import { Textarea } from "./textarea";

afterEach(() => {
  cleanup();
});

describe("Textarea", () => {
  it("renders with default size and variant and merges className", () => {
    render(<Textarea aria-label="Remark" placeholder="Enter remark" className="custom-class" />);

    const el = screen.getByRole("textbox", { name: "Remark" });
    expect(el.getAttribute("placeholder")).toBe("Enter remark");
    expect(el.getAttribute("data-size")).toBe("md");
    expect(el.getAttribute("data-variant")).toBe("outline");
    expect(el.className).toContain("custom-class");
    expect(el.className).toContain("resize-y");
  });

  it("handles uncontrolled and controlled changes with onChange and onValueChange", () => {
    const onChange = vi.fn<() => void>();
    const onValueChange = vi.fn<(value: string) => void>();
    const { rerender } = render(
      <Textarea
        aria-label="Remark"
        defaultValue="Initial"
        onChange={onChange}
        onValueChange={onValueChange}
      />
    );

    const el = screen.getByRole("textbox", { name: "Remark" }) as HTMLTextAreaElement;
    expect(el.value).toBe("Initial");

    fireEvent.change(el, { target: { value: "Settlement note" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith("Settlement note", expect.anything());
    expect(el.value).toBe("Settlement note");

    rerender(<Textarea aria-label="Remark" value="Controlled" onValueChange={onValueChange} />);
    expect(el.value).toBe("Controlled");
  });

  it("inherits compact density from ConfigProvider", () => {
    render(
      <ConfigProvider density="compact">
        <Textarea aria-label="Compact" />
      </ConfigProvider>
    );

    expect(screen.getByRole("textbox", { name: "Compact" }).dataset.size).toBe("sm");
  });

  it("supports variants, resize modes, disabled, and invalid states", () => {
    render(
      <div>
        <Textarea aria-label="Filled" variant="filled" resize="none" />
        <Textarea aria-label="Borderless" variant="borderless" resize="both" />
        <Textarea aria-label="Disabled" disabled />
        <Textarea aria-label="Invalid" invalid />
      </div>
    );

    const filled = screen.getByRole("textbox", { name: "Filled" });
    expect(filled.getAttribute("data-variant")).toBe("filled");
    expect(filled.className).toContain("bg-fill-normal");
    expect(filled.className).toContain("resize-none");

    const borderless = screen.getByRole("textbox", { name: "Borderless" });
    expect(borderless.getAttribute("data-variant")).toBe("borderless");
    expect(borderless.className).toContain("resize");

    const disabledEl = screen.getByRole("textbox", { name: "Disabled" });
    expect(disabledEl.hasAttribute("disabled")).toBe(true);
    expect(disabledEl.hasAttribute("data-disabled")).toBe(true);

    const invalidEl = screen.getByRole("textbox", { name: "Invalid" });
    expect(invalidEl.getAttribute("aria-invalid")).toBe("true");
    expect(invalidEl.hasAttribute("data-invalid")).toBe(true);
  });

  it("forwards ref to the textarea element", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} aria-label="Ref" defaultValue="Text" />);

    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
    expect(ref.current?.value).toBe("Text");
  });

  it("integrates with Base UI Field.Root and Field.Label", () => {
    render(
      <Field.Root invalid>
        <Field.Label>Settlement note</Field.Label>
        <Textarea placeholder="Enter note" />
      </Field.Root>
    );

    const el = screen.getByRole("textbox", { name: "Settlement note" });
    expect(el.hasAttribute("data-invalid")).toBe(true);
    expect(el.hasAttribute("data-filled")).toBe(false);

    fireEvent.change(el, { target: { value: "Approved" } });
    expect(el.hasAttribute("data-filled")).toBe(true);
    expect(el.hasAttribute("data-dirty")).toBe(true);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Textarea aria-label="Remark" />);
    await expectNoA11yViolations(container);
  });
});
