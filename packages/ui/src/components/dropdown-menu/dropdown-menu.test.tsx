import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from "./dropdown-menu";

describe("DropdownMenu", () => {
  it("opens menu and triggers item click", () => {
    const onSelect = vi.fn<() => void>();
    render(
      <DropdownMenu trigger={<button type="button">Actions</button>}>
        <DropdownMenuItem onClick={onSelect}>Export CSV</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>Delete</DropdownMenuItem>
      </DropdownMenu>
    );

    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    const item = screen.getByRole("menuitem", { name: "Export CSV" });
    fireEvent.click(item);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <DropdownMenu defaultOpen trigger={<button type="button">Menu</button>}>
        <DropdownMenuItem>View</DropdownMenuItem>
      </DropdownMenu>
    );
    await expectNoA11yViolations(container);
  });
});
