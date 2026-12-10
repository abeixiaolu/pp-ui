import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { enUS } from "../../config/locales";
import { expectNoA11yViolations } from "../../test/a11y";
import { Pagination } from "./pagination";

describe("Pagination", () => {
  it("renders pages and triggers onPageChange in controlled mode", () => {
    const onPageChange = vi.fn<(page: number) => void>();
    render(
      <ConfigProvider locale={enUS}>
        <Pagination page={2} totalPages={5} onPageChange={onPageChange} />
      </ConfigProvider>
    );

    const activeBtn = screen.getByRole("button", { name: "2" });
    expect(activeBtn.getAttribute("aria-current")).toBe("page");
    expect(activeBtn.hasAttribute("data-active")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("supports uncontrolled mode with defaultPage", () => {
    const onPageChange = vi.fn<(page: number) => void>();
    render(
      <ConfigProvider locale={enUS}>
        <Pagination defaultPage={1} totalPages={5} onPageChange={onPageChange} />
      </ConfigProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    expect(screen.getByRole("button", { name: "3" }).getAttribute("aria-current")).toBe("page");
  });

  it("respects size and density", () => {
    const { container } = render(
      <ConfigProvider density="compact">
        <Pagination totalPages={5} />
      </ConfigProvider>
    );
    const nav = container.querySelector('[data-slot="pagination"]');
    expect(nav?.getAttribute("data-size")).toBe("sm");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Pagination page={1} totalPages={5} onPageChange={() => {}} />);
    await expectNoA11yViolations(container);
  });
});
