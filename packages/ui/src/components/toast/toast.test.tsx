import { createRef } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { enUS, zhCN } from "../../config/locales";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  ToastProvider,
  ToastViewport,
  Toaster,
  createToastManager,
  useToast,
  type ToastAddOptions,
} from "./toast";

afterEach(() => {
  cleanup();
});

function TriggerButton({
  label = "Show Toast",
  options,
}: {
  label?: string;
  options: ToastAddOptions;
}) {
  const toast = useToast();
  return (
    <button type="button" onClick={() => toast.add(options)}>
      {label}
    </button>
  );
}

describe("Toast", () => {
  it("adds, updates, and closes toasts via useToast", () => {
    let lastId = "";

    function Controls() {
      const toast = useToast();
      return (
        <div>
          <button
            type="button"
            onClick={() => {
              lastId = toast.add({
                title: "已保存更改",
                description: "设置已同步到云端。",
              });
            }}
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => {
              toast.update(lastId, {
                title: "同步完成",
                tone: "success",
              });
            }}
          >
            Update
          </button>
          <button type="button" onClick={() => toast.close(lastId)}>
            Close
          </button>
        </div>
      );
    }

    render(
      <Toaster timeout={0}>
        <Controls />
      </Toaster>
    );

    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText("已保存更改")).toBeTruthy();
    expect(screen.getByText("设置已同步到云端。")).toBeTruthy();
    expect(document.querySelector('[data-slot="toast-icon"]')).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Update" }));
    expect(screen.getByText("同步完成")).toBeTruthy();
    const toastEl = document.querySelector('[data-slot="toast"]') as HTMLElement | null;
    expect(toastEl?.dataset.tone).toBe("success");
    expect(document.querySelector('[data-slot="toast-icon"]')).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText("同步完成")).toBeNull();
  });

  it("renders status icons for success, warning, error, and info tones", () => {
    render(
      <Toaster timeout={0} limit={5}>
        <TriggerButton label="Success" options={{ title: "Success toast", tone: "success" }} />
        <TriggerButton label="Warning" options={{ title: "Warning toast", tone: "warning" }} />
        <TriggerButton label="Error" options={{ title: "Error toast", tone: "error" }} />
        <TriggerButton label="Info" options={{ title: "Info toast", tone: "info" }} />
      </Toaster>
    );

    fireEvent.click(screen.getByRole("button", { name: "Success" }));
    fireEvent.click(screen.getByRole("button", { name: "Warning" }));
    fireEvent.click(screen.getByRole("button", { name: "Error" }));
    fireEvent.click(screen.getByRole("button", { name: "Info" }));

    const toasts = Array.from(document.querySelectorAll('[data-slot="toast"]')) as HTMLElement[];
    expect(toasts).toHaveLength(4);
    expect(toasts.map((el) => el.dataset.tone).toSorted()).toEqual([
      "error",
      "info",
      "success",
      "warning",
    ]);
    expect(document.querySelectorAll('[data-slot="toast-icon"]')).toHaveLength(4);
  });

  it("invokes action onClick and renders shortcut KbdGroup", () => {
    const onUndo = vi.fn<() => void>();

    render(
      <Toaster timeout={0}>
        <TriggerButton
          options={{
            title: "已删除条目",
            action: { label: "撤销", onClick: onUndo },
            shortcut: "⌘Z",
          }}
        />
      </Toaster>
    );

    fireEvent.click(screen.getByRole("button", { name: "Show Toast" }));

    const actionButton = screen.getByRole("button", { name: /撤销/ });
    expect(actionButton).toBeTruthy();
    expect(document.querySelectorAll("kbd").length).toBeGreaterThan(0);

    fireEvent.click(actionButton);
    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it("renders localized close button aria-label and dismisses toast on click", () => {
    const { rerender } = render(
      <ConfigProvider locale={zhCN}>
        <Toaster timeout={0}>
          <TriggerButton options={{ title: "可关闭提示", closable: true }} />
        </Toaster>
      </ConfigProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Show Toast" }));
    const zhClose = screen.getByRole("button", { name: zhCN.common.close });
    expect(zhClose).toBeTruthy();

    rerender(
      <ConfigProvider locale={enUS}>
        <Toaster timeout={0}>
          <TriggerButton options={{ title: "可关闭提示", closable: true }} />
        </Toaster>
      </ConfigProvider>
    );

    const enClose = screen.getByRole("button", { name: enUS.common.close });
    expect(enClose).toBeTruthy();

    fireEvent.click(enClose);
    expect(screen.queryByText("可关闭提示")).toBeNull();
  });

  it("supports imperative external createToastManager outside React", () => {
    const manager = createToastManager();

    render(<Toaster toastManager={manager} timeout={0} position="top-right" />);

    const viewport = document.querySelector('[data-slot="toast-viewport"]') as HTMLElement | null;
    expect(viewport?.dataset.position).toBe("top-right");

    act(() => {
      manager.add({
        title: "外部触发提示",
        description: "来自全局请求拦截器",
        data: { tone: "error", closable: true },
      });
    });

    expect(screen.getByText("外部触发提示")).toBeTruthy();
    expect(screen.getByText("来自全局请求拦截器")).toBeTruthy();
    const toastEl = document.querySelector('[data-slot="toast"]') as HTMLElement | null;
    expect(toastEl?.dataset.tone).toBe("error");
  });

  it("forwards ref and applies position on ToastViewport", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <ToastProvider>
        <ToastViewport ref={ref} position="top-center" className="custom-viewport" />
      </ToastProvider>
    );

    expect(ref.current).toBeTruthy();
    expect(ref.current?.dataset.position).toBe("top-center");
    expect(ref.current?.className).toContain("custom-viewport");
  });

  it("has no accessibility violations when displaying toasts", async () => {
    render(
      <ConfigProvider locale={enUS}>
        <Toaster timeout={0}>
          <TriggerButton
            options={{
              title: "Payment completed",
              description: "Receipt has been sent to your email.",
              tone: "success",
              action: { label: "View", onClick: () => {} },
              closable: true,
            }}
          />
        </Toaster>
      </ConfigProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Show Toast" }));
    expect(screen.getByText("Payment completed")).toBeTruthy();

    await expectNoA11yViolations(document.body);
  });
});
