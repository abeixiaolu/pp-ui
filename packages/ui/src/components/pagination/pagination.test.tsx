import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Pagination } from "./pagination";

describe("Pagination", () => {
  it("renders pages and triggers onPageChange", () => {
    const onPageChange = vi.fn<(page: number) => void>();
    render(<Pagination page={2} totalPages={5} onPageChange={onPageChange} />);

    expect(screen.getByRole("button", { name: "2" }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Pagination page={1} totalPages={5} onPageChange={() => {}} />);
    await expectNoA11yViolations(container);
  });
});
