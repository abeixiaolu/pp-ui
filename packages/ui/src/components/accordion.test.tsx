import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";
import { exitFallbackMs, spring } from "../lib/springs";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const ACCORDION_EXIT_FALLBACK_MS = exitFallbackMs(spring.fast);

describe("AccordionContent open / close", () => {
  it("mounts content when a collapsed item is expanded", () => {
    render(
      <Accordion>
        <AccordionItem value="a">
          <AccordionTrigger>Section A</AccordionTrigger>
          <AccordionContent>Content A</AccordionContent>
        </AccordionItem>
      </Accordion>
    );

    const trigger = screen.getByRole("button", { name: "Section A" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Content A")).toBeNull();

    fireEvent.click(trigger);

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Content A")).toBeTruthy();
  });

  it("unmounts content after collapse when keepMounted is false", async () => {
    render(
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a">
          <AccordionTrigger>Section Open</AccordionTrigger>
          <AccordionContent keepMounted={false}>Content Open</AccordionContent>
        </AccordionItem>
      </Accordion>
    );

    const trigger = screen.getByRole("button", { name: "Section Open" });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Content Open")).toBeTruthy();

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    await waitFor(
      () => {
        expect(screen.queryByText("Content Open")).toBeNull();
      },
      { timeout: ACCORDION_EXIT_FALLBACK_MS + 50 }
    );
  });

  it("unmounts via exit fallback timer when animation complete is skipped", () => {
    vi.useFakeTimers();

    render(
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a">
          <AccordionTrigger>Fallback Panel</AccordionTrigger>
          <AccordionContent keepMounted={false}>Fallback Body</AccordionContent>
        </AccordionItem>
      </Accordion>
    );

    fireEvent.click(screen.getByRole("button", { name: "Fallback Panel" }));
    expect(screen.getByText("Fallback Body")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(ACCORDION_EXIT_FALLBACK_MS);
    });

    expect(screen.queryByText("Fallback Body")).toBeNull();
  });

  it("keeps default-open content visible without height locked at 0", () => {
    render(
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a">
          <AccordionTrigger>Default Open</AccordionTrigger>
          <AccordionContent>
            <div data-testid="acc-body">Always On</div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );

    expect(screen.getByRole("button", { name: "Default Open" }).getAttribute("aria-expanded")).toBe(
      "true"
    );
    expect(screen.getByText("Always On")).toBeTruthy();

    const motionShell = screen.getByTestId("acc-body").parentElement?.parentElement as
      | HTMLElement
      | null
      | undefined;
    expect(motionShell).toBeTruthy();
    expect(motionShell?.style.height === "0px").toBe(false);
  });
});
