import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "./alert";
import { IconProvider, type IconComponentProps } from "../config/icon-context";
import { exitFallbackMs, spring } from "../lib/springs";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function CustomErrorIcon(props: IconComponentProps) {
  return <svg data-custom="alert-error" {...props} />;
}

function ControlledAlert() {
  const [open, setOpen] = React.useState(true);

  return (
    <div>
      <Alert open={open} onOpenChange={setOpen} closable title="受控提示" />
      <button type="button" onClick={() => setOpen(true)}>
        重新打开
      </button>
    </div>
  );
}

describe("Alert configuration mode", () => {
  it("renders title, description and action from props", () => {
    render(
      <Alert
        title="保存失败"
        description="请检查网络后重试。"
        action={<button type="button">重试</button>}
      />
    );

    expect(screen.getByText("保存失败").tagName.toLowerCase()).toBe("h5");
    expect(screen.getByText("请检查网络后重试。").tagName.toLowerCase()).toBe("div");
    expect(screen.getByRole("button", { name: "重试" })).toBeTruthy();
  });

  it("renders configuration content before composed children", () => {
    render(
      <Alert title="配置标题">
        <AlertDescription>组合描述</AlertDescription>
      </Alert>
    );

    const alert = screen.getByRole("status");
    expect(alert.textContent).toBe("配置标题组合描述");
  });

  it("uses the global IconSlot for the semantic icon and close icon", () => {
    render(
      <IconProvider icons={{ error: CustomErrorIcon }}>
        <Alert variant="error" title="出错了" closable />
      </IconProvider>
    );

    const alert = screen.getByRole("alert");
    expect(alert.querySelector("[data-custom='alert-error']")).not.toBeNull();
    expect(alert.querySelector("[data-slot='alert-close']")).not.toBeNull();
  });
});

describe("Alert composition mode", () => {
  it("keeps the shadcn composition API and aligns a multi-line description", () => {
    render(
      <Alert variant="warning">
        <AlertTitle>额度不足</AlertTitle>
        <AlertDescription>
          <ul>
            <li>请先充值</li>
            <li>或调整支付方式</li>
          </ul>
        </AlertDescription>
        <AlertAction>
          <button type="button">去充值</button>
        </AlertAction>
      </Alert>
    );

    const alert = screen.getByRole("alert");
    expect(alert.className).toContain("items-start");
    expect(screen.getByRole("heading", { level: 5 }).textContent).toBe("额度不足");
    expect(screen.getByRole("button", { name: "去充值" })).toBeTruthy();
    expect(alert.querySelector("ul")).not.toBeNull();
  });

  it("maps destructive to error visuals", () => {
    render(<Alert variant="destructive" title="删除失败" />);

    const alert = screen.getByRole("alert");
    expect(alert.getAttribute("data-variant")).toBe("destructive");
    expect(alert.className).toContain("bg-destructive-subtle");
    expect(alert.getAttribute("aria-live")).toBe("assertive");
  });

  it("allows role and aria-live overrides", () => {
    const roleOverride = { role: "status" as const, "aria-live": "polite" as const };
    render(<Alert variant="error" {...roleOverride} title="提示" />);

    expect(screen.getByRole("status").getAttribute("aria-live")).toBe("polite");
  });
});

describe("Alert icon and size variants", () => {
  it("hides the icon by default for default variant and shows it for semantic variants", () => {
    const { rerender } = render(<Alert title="默认提示" />);
    expect(document.querySelector("[data-slot='alert-icon']")).toBeNull();

    rerender(<Alert variant="success" title="保存成功" />);
    expect(document.querySelector("[data-slot='alert-icon']")).not.toBeNull();
  });

  it("supports explicit showIcon and size classes", () => {
    render(<Alert variant="default" showIcon size="sm" title="紧凑提示" />);

    const alert = screen.getByRole("status");
    expect(alert.className).toContain("text-xs");
    expect(alert.getAttribute("data-size")).toBe("sm");
    expect(document.querySelector("[data-slot='alert-icon']")).not.toBeNull();
  });

  it("uses the roomier spacing and larger title when a description is present", () => {
    render(<Alert title="账单已生成" description="请在 10 日前完成还款。" />);

    const alert = screen.getByRole("status");
    expect(alert.className).toContain("gap-4");
    expect(alert.className).toContain("px-5");
    expect(alert.className).toContain("py-4");

    const title = screen.getByRole("heading", { level: 5 });
    expect(title.className).toContain("text-base");

    const description = screen.getByText("请在 10 日前完成还款。");
    expect(description.className).toContain("text-sm");
    expect(description.className).toContain("text-foreground");
    expect(description.className).not.toContain("text-muted-foreground");
  });

  it("keeps a single-line title at body size", () => {
    render(<Alert title="实名认证已通过" />);

    const title = screen.getByRole("heading", { level: 5 });
    expect(title.className).toContain("text-sm");
    expect(title.className).not.toContain("text-base");
  });

  it("keeps the close button transparent with a color-only hover", () => {
    render(<Alert variant="info" title="可关闭提示" closable />);

    const close = screen.getByRole("button", { name: "关闭" });
    expect(close.className).toContain("hover:text-foreground");
    expect(close.className).toContain("focus-visible:ring-2");
    expect(close.className).not.toContain("active:scale-95");
    expect(close.className).not.toContain("hover:bg-");
  });

  it("applies banner geometry while keeping the semantic appearance", () => {
    render(<Alert variant="info" appearance="solid" banner title="系统公告" />);

    const alert = screen.getByRole("status");
    expect(alert.className).toContain("rounded-none");
    expect(alert.className).toContain("border-0");
    expect(alert.className).not.toContain("border-b");
    expect(alert.className).toContain("bg-info");
    expect(alert.className).toContain("text-info-foreground");
    expect(alert.getAttribute("data-banner")).toBe("");
  });
});

const ALERT_CLOSE_FALLBACK_MS = exitFallbackMs({
  exit: { duration: spring.moderate.exit.duration * 2 },
});

describe("Alert open state", () => {
  it("unmounts automatically after the exit fallback", () => {
    vi.useFakeTimers();

    render(<Alert title="可关闭提示" closable />);

    fireEvent.click(screen.getByRole("button", { name: "关闭" }));

    expect(document.querySelector("[data-slot='alert-root']")?.getAttribute("data-state")).toBe(
      "closed"
    );

    act(() => {
      vi.advanceTimersByTime(ALERT_CLOSE_FALLBACK_MS);
    });

    expect(screen.queryByText("可关闭提示")).toBeNull();
  });

  it("unmounts when the collapse animation completes without waiting for the fallback", async () => {
    render(<Alert title="过渡结束卸载" closable />);

    fireEvent.click(screen.getByRole("button", { name: "关闭" }));

    expect(document.querySelector("[data-slot='alert-collapse']")).not.toBeNull();

    await waitFor(
      () => {
        expect(screen.queryByText("过渡结束卸载")).toBeNull();
      },
      { timeout: ALERT_CLOSE_FALLBACK_MS }
    );
  });

  it("keeps controlled open stable and clears the close fallback when reopened", () => {
    vi.useFakeTimers();

    render(<ControlledAlert />);

    fireEvent.click(screen.getByRole("button", { name: "关闭" }));
    expect(screen.getByText("受控提示")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(100);
    });

    fireEvent.click(screen.getByRole("button", { name: "重新打开" }));

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.getByText("受控提示")).toBeTruthy();
    expect(document.querySelector("[data-slot='alert-root']")?.getAttribute("data-state")).toBe(
      "open"
    );
  });

  it("does not render when defaultOpen is false", () => {
    render(<Alert defaultOpen={false} title="初始关闭" />);
    expect(screen.queryByText("初始关闭")).toBeNull();
  });

  it("remounts after controlled close and keeps expanded content visible", () => {
    vi.useFakeTimers();

    render(<ControlledAlert />);

    fireEvent.click(screen.getByRole("button", { name: "关闭" }));
    act(() => {
      vi.advanceTimersByTime(ALERT_CLOSE_FALLBACK_MS);
    });
    expect(screen.queryByText("受控提示")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "重新打开" }));

    expect(screen.getByText("受控提示")).toBeTruthy();
    expect(document.querySelector("[data-slot='alert-root']")?.getAttribute("data-state")).toBe(
      "open"
    );
    expect(document.querySelector("[data-slot='alert-collapse']")).not.toBeNull();
    // 展开态 body 不应被 aria-hidden 锁死（此前 contentHeight=0 会卡在收起视觉）
    expect(
      document.querySelector("[data-slot='alert-body']")?.getAttribute("aria-hidden")
    ).toBeNull();
  });

  it("opens from controlled open={false} and remounts expanded content", () => {
    function InitiallyClosedAlert() {
      const [open, setOpen] = React.useState(false);
      return (
        <div>
          <Alert open={open} onOpenChange={setOpen} closable title="稍后打开" />
          <button type="button" onClick={() => setOpen(true)}>
            打开
          </button>
        </div>
      );
    }

    render(<InitiallyClosedAlert />);
    expect(screen.queryByText("稍后打开")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "打开" }));

    expect(screen.getByText("稍后打开")).toBeTruthy();
    expect(document.querySelector("[data-slot='alert-collapse']")).not.toBeNull();
    expect(document.querySelector("[data-slot='alert-root']")?.getAttribute("data-state")).toBe(
      "open"
    );
    expect(
      document.querySelector("[data-slot='alert-body']")?.getAttribute("aria-hidden")
    ).toBeNull();
  });
});
