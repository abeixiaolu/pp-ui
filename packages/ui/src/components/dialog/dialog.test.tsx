import { createRef, useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { enUS, zhCN } from "../../config/locales";
import { useSurface } from "../../config/surface";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

if (typeof window.PointerEvent !== "function") {
  window.PointerEvent = class extends MouseEvent {} as typeof PointerEvent;
}

afterEach(() => {
  cleanup();
});

function SurfaceProbe() {
  const level = useSurface();
  return <span data-testid="surface-level">{level}</span>;
}

describe("Dialog", () => {
  it("opens from trigger and closes via the localized close button", () => {
    render(
      <ConfigProvider locale={zhCN}>
        <Dialog>
          <DialogTrigger>打开弹窗</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>确认操作</DialogTitle>
              <DialogDescription>请确认是否继续执行此操作。</DialogDescription>
            </DialogHeader>
            <DialogBody>主体内容</DialogBody>
            <DialogFooter>
              <DialogClose>取消</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </ConfigProvider>
    );

    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "打开弹窗" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeTruthy();
    expect(screen.getByText("确认操作")).toBeTruthy();
    expect(screen.getByText("主体内容")).toBeTruthy();

    const closeBtn = screen.getByRole("button", { name: zhCN.common.close });
    expect(closeBtn).toBeTruthy();

    fireEvent.click(closeBtn);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("uses English locale aria-label and supports hiding the close button", () => {
    const { rerender } = render(
      <ConfigProvider locale={enUS}>
        <Dialog defaultOpen>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Profile</DialogTitle>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </ConfigProvider>
    );

    expect(screen.getByRole("button", { name: enUS.common.close })).toBeTruthy();

    rerender(
      <ConfigProvider locale={enUS}>
        <Dialog defaultOpen>
          <DialogContent showClose={false}>
            <DialogHeader>
              <DialogTitle>Edit Profile</DialogTitle>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </ConfigProvider>
    );

    expect(screen.queryByRole("button", { name: enUS.common.close })).toBeNull();
  });

  it("supports controlled open state and onOpenChange", () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();

    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open Controlled
          </button>
          <Dialog
            open={open}
            onOpenChange={(next) => {
              onOpenChange(next);
              setOpen(next);
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Controlled Dialog</DialogTitle>
              </DialogHeader>
              <DialogFooter>
                <DialogClose>Done</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      );
    }

    render(<Controlled />);

    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Open Controlled" }));
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("applies size variants and forwards ref on DialogContent", () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      <Dialog defaultOpen>
        <DialogContent ref={ref} size="sm" className="custom-dialog">
          <DialogHeader>
            <DialogTitle>Small Dialog</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog.dataset.size).toBe("sm");
    expect(dialog.className).toContain("max-w-md");
    expect(dialog.className).toContain("custom-dialog");
    expect(ref.current).toBe(dialog);

    rerender(
      <Dialog defaultOpen>
        <DialogContent ref={ref} size="xl">
          <DialogHeader>
            <DialogTitle>XL Dialog</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );

    expect(screen.getByRole("dialog").dataset.size).toBe("xl");
    expect(screen.getByRole("dialog").className).toContain("max-w-4xl");
  });

  it("elevates nested surface level above 0 inside DialogContent", () => {
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Surface Check</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <SurfaceProbe />
          </DialogBody>
        </DialogContent>
      </Dialog>
    );

    const level = Number(screen.getByTestId("surface-level").textContent);
    expect(level).toBeGreaterThan(0);
  });

  it("has no accessibility violations when open", async () => {
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accessible Dialog</DialogTitle>
            <DialogDescription>All interactive controls are properly labeled.</DialogDescription>
          </DialogHeader>
          <DialogBody>Dialog body text.</DialogBody>
          <DialogFooter>
            <DialogClose>Close</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );

    await expectNoA11yViolations(document.body);
  });
});
