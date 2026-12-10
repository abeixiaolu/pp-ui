import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Textarea } from "./textarea";

describe("Textarea", () => {
  it("renders and handles input changes", () => {
    const onChange = vi.fn<() => void>();
    render(<Textarea aria-label="Remark" placeholder="Enter remark" onChange={onChange} />);

    const el = screen.getByPlaceholderText("Enter remark") as HTMLTextAreaElement;
    fireEvent.change(el, { target: { value: "Settlement note" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(el.value).toBe("Settlement note");
  });

  it("sets aria-invalid when invalid is true", () => {
    render(<Textarea aria-label="Remark" invalid />);
    expect(screen.getByRole("textbox", { name: "Remark" }).getAttribute("aria-invalid")).toBe(
      "true"
    );
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Textarea aria-label="Remark" />);
    await expectNoA11yViolations(container);
  });
});
