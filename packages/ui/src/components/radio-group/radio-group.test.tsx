import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vite-plus/test";

import { ConfigProvider } from "../config-provider";
import { Label } from "../label";
import {
  RadioGroup,
  RadioGroupItem,
  type RadioOption,
  type RadioGroupSize,
  type RadioGroupVariant,
} from "./radio-group";

beforeAll(() => {
  // jsdom 没有 PointerEvent，而 Base UI 的点击派发会构造它。
  if (typeof window !== "undefined" && !window.PointerEvent) {
    class PointerEventPolyfill extends MouseEvent {}
    (window as unknown as Record<string, unknown>).PointerEvent = PointerEventPolyfill;
  }
});

afterEach(() => {
  cleanup();
});

function radios() {
  return screen.getAllByRole("radio") as HTMLElement[];
}

function checkedState(element: Element) {
  return element.getAttribute("aria-checked");
}

function OptionGroup({
  variant,
  size,
  defaultValue = "a",
  disabled,
  readOnly,
  orientation,
  "aria-invalid": ariaInvalid,
}: {
  variant?: RadioGroupVariant;
  size?: RadioGroupSize;
  defaultValue?: string;
  disabled?: boolean;
  readOnly?: boolean;
  orientation?: "vertical" | "horizontal";
  "aria-invalid"?: boolean | "true" | "false";
}) {
  return (
    <RadioGroup
      variant={variant}
      size={size}
      defaultValue={defaultValue}
      disabled={disabled}
      readOnly={readOnly}
      orientation={orientation}
      aria-invalid={ariaInvalid}
      aria-label="options"
    >
      <RadioGroupItem value="a" label="Alpha" />
      <RadioGroupItem value="b" label="Beta" />
      <RadioGroupItem value="c" label="Gamma" />
    </RadioGroup>
  );
}

describe("RadioGroup selection", () => {
  it("supports uncontrolled selection and exposes role / aria-checked", () => {
    render(<OptionGroup defaultValue="b" />);
    const [a, b, c] = radios();

    expect(radios()).toHaveLength(3);
    expect(checkedState(a)).toBe("false");
    expect(checkedState(b)).toBe("true");
    expect(checkedState(c)).toBe("false");

    fireEvent.click(a);

    expect(checkedState(a)).toBe("true");
    expect(checkedState(b)).toBe("false");
  });

  it("supports controlled selection and calls onValueChange", () => {
    const onValueChange = vi.fn<(value: string) => void>();

    function Controlled() {
      const [value, setValue] = useState("a");
      return (
        <RadioGroup
          value={value}
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next as string);
          }}
          aria-label="controlled"
        >
          <RadioGroupItem value="a" label="Alpha" />
          <RadioGroupItem value="b" label="Beta" />
        </RadioGroup>
      );
    }

    render(<Controlled />);
    const [a, b] = radios();

    fireEvent.click(b);

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0][0]).toBe("b");
    expect(checkedState(a)).toBe("false");
    expect(checkedState(b)).toBe("true");
  });

  it("keeps the external Label composition working", () => {
    render(
      <RadioGroup defaultValue="a" aria-label="composed">
        <div>
          <RadioGroupItem value="a" id="rg-composed-a" />
          <Label htmlFor="rg-composed-a">Option A</Label>
        </div>
        <div>
          <RadioGroupItem value="b" id="rg-composed-b" />
          <Label htmlFor="rg-composed-b">Option B</Label>
        </div>
      </RadioGroup>
    );

    fireEvent.click(screen.getByText("Option B"));

    const [a, b] = radios();
    expect(checkedState(a)).toBe("false");
    expect(checkedState(b)).toBe("true");
  });

  it("selects when the built-in label is clicked", () => {
    render(
      <RadioGroup defaultValue="a" aria-label="built-in">
        <RadioGroupItem value="a" label="Alpha" />
        <RadioGroupItem value="b" label="Beta" />
      </RadioGroup>
    );

    fireEvent.click(screen.getByText("Beta"));

    const [a, b] = radios();
    expect(checkedState(a)).toBe("false");
    expect(checkedState(b)).toBe("true");
  });
});

describe("RadioGroup options", () => {
  it("renders options and ignores children when options are provided", () => {
    const options: RadioOption[] = [
      { value: "x", label: "Option X" },
      { value: "y", label: "Option Y" },
    ];

    render(
      <RadioGroup options={options} defaultValue="x" aria-label="options-driven">
        <RadioGroupItem value="z" label="Ignored Option" />
      </RadioGroup>
    );

    expect(radios()).toHaveLength(2);
    expect(screen.getByText("Option X")).toBeTruthy();
    expect(screen.queryByText("Ignored Option")).toBeNull();
  });

  it("applies per-option disabled to a single option", () => {
    const options: RadioOption[] = [
      { value: "x", label: "Option X" },
      { value: "y", label: "Option Y", disabled: true },
    ];

    render(<RadioGroup options={options} defaultValue="x" aria-label="options-disabled" />);

    fireEvent.click(screen.getByText("Option Y"));

    const [x, y] = radios();
    expect(checkedState(x)).toBe("true");
    expect(checkedState(y)).toBe("false");
  });
});

describe("RadioGroup orientation", () => {
  it("defaults to vertical and reflects horizontal", () => {
    const { rerender } = render(<OptionGroup />);
    let group = screen.getByRole("radiogroup");
    expect(group.getAttribute("aria-orientation")).toBe("vertical");
    expect(group.getAttribute("data-orientation")).toBe("vertical");

    rerender(<OptionGroup orientation="horizontal" />);
    group = screen.getByRole("radiogroup");
    expect(group.getAttribute("aria-orientation")).toBe("horizontal");
    expect(group.getAttribute("data-orientation")).toBe("horizontal");
  });

  it("defaults button groups to horizontal", () => {
    render(<OptionGroup variant="button" />);
    expect(screen.getByRole("radiogroup").getAttribute("data-orientation")).toBe("horizontal");
  });
});

describe("RadioGroup variants", () => {
  const variants: RadioGroupVariant[] = ["default", "button", "card"];

  for (const variant of variants) {
    it(`renders the ${variant} variant and stays selectable`, () => {
      render(<OptionGroup variant={variant} defaultValue="a" />);

      const items = radios();
      expect(items.every((item) => item.getAttribute("data-variant") === variant)).toBe(true);
      expect(screen.getByRole("radio", { name: "Beta" })).toBe(items[1]);

      fireEvent.click(screen.getByText("Beta"));
      expect(checkedState(items[1])).toBe("true");
      expect(checkedState(items[0])).toBe("false");
    });
  }
});

describe("RadioGroup sizes", () => {
  const sizes: RadioGroupSize[] = ["sm", "md", "lg"];

  for (const size of sizes) {
    it(`exposes the ${size} size on the group and every item`, () => {
      render(<OptionGroup size={size} />);

      expect(screen.getByRole("radiogroup").getAttribute("data-size")).toBe(size);
      expect(radios().every((item) => item.getAttribute("data-size") === size)).toBe(true);
    });
  }

  it("defaults to md", () => {
    render(<OptionGroup />);
    expect(screen.getByRole("radiogroup").getAttribute("data-size")).toBe("md");
  });
});

describe("RadioGroup disabled and readOnly", () => {
  it("disables the whole group", () => {
    render(<OptionGroup defaultValue="a" disabled />);

    fireEvent.click(screen.getByText("Beta"));

    const [a, b] = radios();
    expect(checkedState(a)).toBe("true");
    expect(checkedState(b)).toBe("false");
  });

  it("disables a single option while others stay interactive", () => {
    render(
      <RadioGroup defaultValue="a" aria-label="mixed">
        <RadioGroupItem value="a" label="Alpha" />
        <RadioGroupItem value="b" label="Beta" disabled />
        <RadioGroupItem value="c" label="Gamma" />
      </RadioGroup>
    );

    fireEvent.click(screen.getByText("Beta"));
    let items = radios();
    expect(checkedState(items[0])).toBe("true");

    fireEvent.click(screen.getByText("Gamma"));
    items = radios();
    expect(checkedState(items[2])).toBe("true");
  });

  it("does not change when readOnly", () => {
    render(<OptionGroup defaultValue="a" readOnly />);

    fireEvent.click(screen.getByText("Beta"));

    const [a, b] = radios();
    expect(checkedState(a)).toBe("true");
    expect(checkedState(b)).toBe("false");
  });
});

describe("RadioGroup invalid state", () => {
  it("passes aria-invalid from the group to each item", () => {
    render(<OptionGroup aria-invalid="true" />);
    expect(radios().every((item) => item.getAttribute("aria-invalid") === "true")).toBe(true);
  });
});

describe("RadioGroup keyboard", () => {
  it("moves selection with arrow keys", async () => {
    render(<OptionGroup defaultValue="a" />);
    const [a, b, c] = radios();

    a.focus();
    fireEvent.keyDown(a, { key: "ArrowDown" });

    await waitFor(
      () => {
        expect(checkedState(a)).toBe("false");
        expect(checkedState(b)).toBe("true");
      },
      { timeout: 3000 }
    );

    fireEvent.keyDown(b, { key: "ArrowRight" });
    await waitFor(
      () => {
        expect(checkedState(c)).toBe("true");
      },
      { timeout: 3000 }
    );
  });
});

describe("RadioGroup form integration", () => {
  it("exposes name and required on the native inputs", () => {
    const { container } = render(
      <form>
        <RadioGroup name="plan" required defaultValue="a" aria-label="plan">
          <RadioGroupItem value="a" label="Alpha" />
          <RadioGroupItem value="b" label="Beta" />
        </RadioGroup>
      </form>
    );

    const inputs = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
    expect(inputs).toHaveLength(2);
    for (const input of inputs) {
      expect(input.getAttribute("name")).toBe("plan");
      expect(input.hasAttribute("required")).toBe(true);
    }
  });
});

describe("RadioGroup config defaults", () => {
  it("reads size and disabled from ConfigProvider but lets props win", () => {
    const { rerender } = render(
      <ConfigProvider size="sm" disabled>
        <RadioGroup aria-label="from-config">
          <RadioGroupItem value="a" label="Alpha" />
        </RadioGroup>
      </ConfigProvider>
    );

    expect(screen.getByRole("radiogroup").getAttribute("data-size")).toBe("sm");
    expect(radios()[0].getAttribute("data-disabled")).not.toBeNull();

    rerender(
      <ConfigProvider size="sm" disabled>
        <RadioGroup size="lg" disabled={false} aria-label="override-config">
          <RadioGroupItem value="a" label="Alpha" />
        </RadioGroup>
      </ConfigProvider>
    );

    expect(screen.getByRole("radiogroup").getAttribute("data-size")).toBe("lg");
    expect(radios()[0].getAttribute("data-disabled")).toBeNull();
  });
});
