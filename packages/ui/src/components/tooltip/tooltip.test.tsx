import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { Button } from "../button";
import {
  Tooltip,
  TooltipContent,
  TooltipGroup,
  TooltipPortalContainer,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "./tooltip";

if (typeof window !== "undefined" && typeof window.PointerEvent === "undefined") {
  window.PointerEvent = MouseEvent as unknown as typeof PointerEvent;
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

async function waitGone(text: string) {
  await waitFor(() => {
    expect(screen.queryByText(text)).toBeNull();
  });
}

function PortalHarness() {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  return (
    <div>
      <div ref={setNode} data-testid="portal-target" />
      <TooltipProvider>
        <TooltipPortalContainer value={node}>
          <Tooltip content="Portalled" forceOpen>
            <Button>Portal Trigger</Button>
          </Tooltip>
        </TooltipPortalContainer>
      </TooltipProvider>
    </div>
  );
}

describe("Tooltip content API", () => {
  it("opens on focus, exposes aria-describedby, and closes on Escape", async () => {
    render(
      <TooltipProvider>
        <Tooltip content="Tip Body">
          <Button>Tip Trigger</Button>
        </Tooltip>
      </TooltipProvider>
    );

    const trigger = screen.getByRole("button", { name: "Tip Trigger" });
    fireEvent.focus(trigger);

    const body = await screen.findByText("Tip Body");
    const describedBy = trigger.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy!)?.contains(body)).toBe(true);

    fireEvent.keyDown(document, { key: "Escape" });
    await waitGone("Tip Body");
  });

  it("opens and closes on hover", async () => {
    render(
      <TooltipProvider>
        <Tooltip content="Hover Body">
          <Button>Hover Trigger</Button>
        </Tooltip>
      </TooltipProvider>
    );

    const trigger = screen.getByRole("button", { name: "Hover Trigger" });
    fireEvent.pointerMove(trigger);
    fireEvent.focus(trigger);
    expect(await screen.findByText("Hover Body")).toBeDefined();

    fireEvent.pointerLeave(trigger);
    fireEvent.blur(trigger);
    await waitGone("Hover Body");
  });

  it("forceOpen renders immediately", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <TooltipProvider>
        <Tooltip content="Forced" forceOpen onOpenChange={onOpenChange}>
          <Button>Forced Trigger</Button>
        </Tooltip>
      </TooltipProvider>
    );
    expect(screen.getByText("Forced")).toBeDefined();
  });

  it("renders one key cap per key and hides the caps from assistive tech", async () => {
    render(
      <TooltipProvider>
        <Tooltip
          forceOpen
          content={
            <span>
              Save label <TooltipShortcut>{"⌘S"}</TooltipShortcut>
            </span>
          }
        >
          <Button>Save</Button>
        </Tooltip>
      </TooltipProvider>
    );

    expect(await screen.findByText(/Save label/)).toBeDefined();
    const caps = document.querySelectorAll("kbd");
    expect(caps.length).toBe(2);
    expect(caps[0].parentElement?.getAttribute("aria-hidden")).toBe("true");
  });

  it("turns the bubble pointer-events off when not hoverable", async () => {
    render(
      <TooltipProvider>
        <Tooltip content="No Hover" hoverable={false} forceOpen>
          <Button>Pass Through</Button>
        </Tooltip>
      </TooltipProvider>
    );

    const body = await screen.findByText("No Hover");
    const wrapper = body.closest('[role="presentation"]');
    expect(wrapper?.className).toContain("pointer-events-none");
  });

  it("portals into a provided container", async () => {
    render(<PortalHarness />);
    const body = await screen.findByText("Portalled");
    const target = screen.getByTestId("portal-target");
    expect(target.contains(body)).toBe(true);
  });
});

describe("Tooltip legacy compound API", () => {
  it("works without an explicit provider", async () => {
    render(
      <Tooltip>
        <TooltipTrigger render={<Button />}>Legacy Trigger</TooltipTrigger>
        <TooltipContent>Legacy Body</TooltipContent>
      </Tooltip>
    );

    const trigger = screen.getByRole("button", { name: "Legacy Trigger" });
    fireEvent.focus(trigger);
    expect(await screen.findByText("Legacy Body")).toBeDefined();
  });
});

describe("TooltipGroup", () => {
  it("shares one bubble across adjacent triggers", async () => {
    render(
      <TooltipGroup>
        <Tooltip content="Alpha Bubble">
          <Button>Alpha</Button>
        </Tooltip>
        <Tooltip content="Beta Bubble">
          <Button>Beta</Button>
        </Tooltip>
      </TooltipGroup>
    );

    const alpha = screen.getByRole("button", { name: "Alpha" });
    fireEvent.focus(alpha);
    expect(await screen.findByText("Alpha Bubble")).toBeDefined();
    expect(screen.queryByText("Beta Bubble")).toBeNull();

    const beta = screen.getByRole("button", { name: "Beta" });
    fireEvent.pointerMove(beta);
    fireEvent.blur(alpha);
    fireEvent.focus(beta);
    expect(await screen.findByText("Beta Bubble")).toBeDefined();
    // 交接后旧气泡会被卸载，始终只剩一个气泡。
    await waitFor(() => {
      expect(screen.queryByText("Alpha Bubble")).toBeNull();
    });
  });
});
