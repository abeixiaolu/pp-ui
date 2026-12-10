import { createRef } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Input } from "../input";
import { Field } from "./field";

afterEach(() => {
  cleanup();
});

describe("Field", () => {
  it("renders label, description, and error message", () => {
    render(
      <Field label="Merchant ID" description="10-digit identifier" error="Required field" invalid>
        <Input placeholder="Enter ID" />
      </Field>
    );

    expect(screen.getByText("Merchant ID")).toBeTruthy();
    expect(screen.getByText("10-digit identifier")).toBeTruthy();
    expect(screen.getByText("Required field")).toBeTruthy();
  });

  it("propagates disabled state and forwards ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Field ref={ref} label="Disabled Field" disabled>
        <Input placeholder="Disabled" />
      </Field>
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current?.hasAttribute("data-disabled")).toBe(true);
    expect(screen.getByText("Disabled Field").hasAttribute("data-disabled")).toBe(true);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Field label="Account Name" description="Legal entity name">
        <Input />
      </Field>
    );
    await expectNoA11yViolations(container);
  });
});
