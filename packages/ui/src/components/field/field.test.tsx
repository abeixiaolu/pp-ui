import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Input } from "../input";
import { Field } from "./field";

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

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Field label="Account Name" description="Legal entity name">
        <Input />
      </Field>
    );
    await expectNoA11yViolations(container);
  });
});
