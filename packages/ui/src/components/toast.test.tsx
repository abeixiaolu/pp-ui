import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it } from "vite-plus/test";

import { ConfigProvider } from "../config/config-provider";
import { enUS, zhCN } from "../config/locales";
import {
  Toast,
  ToastClose,
  ToastPortal,
  ToastProvider,
  ToastViewport,
  Toaster,
  createToastManager,
  useToastManager,
  type ToastManager,
} from "./toast";

afterEach(() => {
  cleanup();
});

function Trigger({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick}>
      {label}
    </button>
  );
}

function renderWithToaster(
  ui: React.ReactNode,
  options?: {
    manager?: ToastManager;
    position?: React.ComponentProps<typeof Toaster>["position"];
    locale?: typeof zhCN | typeof enUS;
  }
) {
  const manager = options?.manager ?? createToastManager();

  return {
    manager,
    ...render(
      <ConfigProvider locale={options?.locale ?? zhCN}>
        <Toaster toastManager={manager} position={options?.position} timeout={0}>
          {ui}
        </Toaster>
      </ConfigProvider>
    ),
  };
}

describe("Toast shortcuts", () => {
  it("writes the correct type for semantic shortcut methods", async () => {
    const manager = createToastManager();
    renderWithToaster(
      <Trigger label="成功" onClick={() => manager.success({ title: "提交成功" })} />,
      { manager }
    );

    fireEvent.click(screen.getByRole("button", { name: "成功" }));

    await waitFor(() => {
      const root = document.querySelector('[data-slot="toast"]');
      expect(root).not.toBeNull();
      expect(root?.getAttribute("data-type")).toBe("success");
    });
  });
});

describe("Toast position", () => {
  it("defaults Message to top and Notification to top-right", () => {
    renderWithToaster(<span>app</span>);
    const positions = [...document.querySelectorAll("[data-slot='toast-viewport']")].map((node) =>
      node.getAttribute("data-position")
    );
    expect(positions).toEqual(["top", "top-right"]);
  });
});

describe("Toast close all", () => {
  it("closes every toast when close is called without an id", async () => {
    const manager = createToastManager();
    renderWithToaster(
      <Trigger
        label="弹出"
        onClick={() => {
          manager.info({ title: "第一条", timeout: 0 });
          manager.success({ title: "第二条", timeout: 0 });
        }}
      />,
      { manager }
    );

    fireEvent.click(screen.getByRole("button", { name: "弹出" }));

    await waitFor(() => {
      expect(screen.getByText("第一条")).toBeTruthy();
      expect(screen.getByText("第二条")).toBeTruthy();
    });

    act(() => {
      manager.close();
    });

    await waitFor(() => {
      expect(screen.queryByText("第一条")).toBeNull();
      expect(screen.queryByText("第二条")).toBeNull();
    });
  });
});

describe("Toast Message and Notification looks", () => {
  it("uses Message look without a close button when only a title is present", async () => {
    const manager = createToastManager();
    renderWithToaster(
      <Trigger label="消息" onClick={() => manager.success({ title: "复制成功" })} />,
      { manager }
    );

    fireEvent.click(screen.getByRole("button", { name: "消息" }));

    await waitFor(() => {
      const root = document.querySelector('[data-slot="toast"]');
      expect(root?.getAttribute("data-toast-variant")).toBe("message");
      expect(root?.getAttribute("data-position")).toBe("top");
      expect(screen.getByText("复制成功")).toBeTruthy();
      expect(document.querySelector('[data-slot="toast-close"]')).toBeNull();
    });
  });

  it("uses Notification look with a close button when description or action exists", async () => {
    const manager = createToastManager();
    renderWithToaster(
      <Trigger
        label="通知"
        onClick={() =>
          manager.warning({
            title: "结算单待审核",
            description: "共 12 笔订单待确认",
            actionProps: { children: "去处理" },
          })
        }
      />,
      { manager }
    );

    fireEvent.click(screen.getByRole("button", { name: "通知" }));

    await waitFor(() => {
      const root = document.querySelector('[data-slot="toast"]');
      expect(root?.getAttribute("data-toast-variant")).toBe("notification");
      expect(root?.getAttribute("data-position")).toBe("top-right");
      expect(screen.getByText("结算单待审核")).toBeTruthy();
      expect(screen.getByText("共 12 笔订单待确认")).toBeTruthy();
      expect(screen.getByRole("button", { name: "去处理" })).toBeTruthy();
      const close = document.querySelector('[data-slot="toast-close"]');
      expect(close).not.toBeNull();
      expect(close?.getAttribute("aria-label")).toBe("关闭");
    });
  });
});

function CloseChildrenProbeList() {
  const { toasts } = useToastManager();

  return toasts.map((toastItem) => (
    <Toast key={toastItem.id} toast={toastItem}>
      {/* @ts-expect-error 刻意验证不再接受 children 换图标 */}
      <ToastClose>自定义关闭</ToastClose>
    </Toast>
  ));
}

describe("ToastClose", () => {
  it("always renders the IconSlot close icon and ignores children replacement", async () => {
    const manager = createToastManager();

    render(
      <ConfigProvider locale={enUS}>
        <ToastProvider toastManager={manager} timeout={0}>
          <Trigger
            label="probe"
            onClick={() => manager.info({ title: "标题", description: "描述" })}
          />
          <ToastPortal>
            <ToastViewport>
              <CloseChildrenProbeList />
            </ToastViewport>
          </ToastPortal>
        </ToastProvider>
      </ConfigProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "probe" }));

    await waitFor(() => {
      const close = document.querySelector('[data-slot="toast-close"]');
      expect(screen.queryByText("自定义关闭")).toBeNull();
      expect(close).not.toBeNull();
      expect(close?.getAttribute("aria-label")).toBe("Close");
      expect(close?.querySelector("svg")).not.toBeNull();
    });
  });
});
