import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import { Button1 } from "./button1";

afterEach(cleanup);
describe("Button1", () => {
  it("uses the design default, compact density and explicit size overrides", () => {
    const ref = createRef<HTMLButtonElement>();
    const { rerender } = render(<Button1 ref={ref}>Query</Button1>);
    expect(ref.current?.dataset.size).toBe("lg");
    rerender(
      <ConfigProvider density="compact">
        <Button1>Query</Button1>
      </ConfigProvider>
    );
    expect(screen.getByRole("button").dataset.size).toBe("sm");
    rerender(
      <ConfigProvider density="compact">
        <Button1 size="xl">Query</Button1>
      </ConfigProvider>
    );
    expect(screen.getByRole("button").dataset.size).toBe("xl");
  });
  it("activates once, suppresses repeated activation while busy or disabled and recovers", () => {
    const onClick = vi.fn<() => void>();
    const { rerender } = render(<Button1 onClick={onClick}>Query</Button1>);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <Button1 loading onClick={onClick}>
        Query
      </Button1>
    );
    expect(screen.getByRole("button").getAttribute("aria-busy")).toBe("true");
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button"));
    rerender(
      <Button1 disabled onClick={onClick}>
        Query
      </Button1>
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<Button1 onClick={onClick}>Query</Button1>);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(2);
  });
  it("preserves the accessible label when swapping the leading icon for the spinner", async () => {
    const { container } = render(
      <Button1 leadingIcon={<svg />} loading>
        Search transactions
      </Button1>
    );
    expect(
      screen.getByRole("button", { name: "Search transactions" }).querySelector("[data-swapped]")
    ).toBeTruthy();
    await expectNoA11yViolations(container);
  });
});
