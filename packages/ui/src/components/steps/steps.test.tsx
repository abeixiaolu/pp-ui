import { createRef } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { enUS } from "../../config/locales";
import { expectNoA11yViolations } from "../../test/a11y";
import { Steps, type StepItem, type StepStatus } from "./steps";

afterEach(cleanup);

const stages = Array.from({ length: 6 }, (_, index) => ({
  id: String(index),
  title: "Stage " + (index + 1),
  description: "Description " + (index + 1),
}));
describe("Steps", () => {
  it("exposes the Figma icon and step as independently renderable components", () => {
    render(
      <>
        <Steps.StepIcon status="notStarted" aria-label="Not Started" />
        <ol>
          <Steps.Step position="last" item={{ id: "end", title: "Title", status: "completed" }} />
        </ol>
      </>
    );
    expect(screen.getByRole("img", { name: "Not Started" }).textContent).toBe("2");
    const step = screen.getByRole("listitem");
    expect(step.dataset.orientation).toBe("vertical");
    expect(step.dataset.position).toBe("last");
    expect(step.querySelector('[data-slot="step-icon"]')?.getAttribute("data-state")).toBe(
      "completed"
    );
    expect(step.querySelector('[data-slot="step-connector"]')).toBeNull();
  });

  describe.each(["horizontal", "vertical"] as const)("%s", (orientation) => {
    it.each([2, 3, 4, 5, 6])("connects %i ordered stages with no trailing line", (count) => {
      render(<Steps orientation={orientation} items={stages.slice(0, count)} />);
      const list = screen.getByRole("list");
      const children = within(list).getAllByRole("listitem");
      expect(list.dataset.orientation).toBe(orientation);
      expect(children).toHaveLength(count);
      expect(list.querySelectorAll('[data-slot="step-connector"]')).toHaveLength(count - 1);
      expect(children.at(-1)?.querySelector('[data-slot="step-connector"]')).toBeNull();
    });
  });

  it("reserves the horizontal last connector space only when connectors are enabled", () => {
    const { container, rerender } = render(<Steps items={stages} />);
    const last = container.querySelector("li:last-child")!;
    expect(last.querySelector('[data-slot="step-connector-space"]')).toBeTruthy();
    expect(last.querySelector('[data-slot="step-connector"]')).toBeNull();
    rerender(<Steps items={stages} showConnector={false} />);
    expect(container.querySelector('[data-slot="step-connector-space"]')).toBeNull();
  });

  it("exposes all horizontal states and only renders numbers for numbered states", () => {
    const statuses: StepStatus[] = ["completed", "inProgress", "notStarted", "error", "incomplete"];
    render(
      <Steps
        items={statuses.map((status, index) => ({ ...stages[index]!, status, number: "09" }))}
      />
    );
    expect(screen.getAllByRole("listitem").map((node) => node.dataset.state)).toEqual(statuses);
    expect(screen.getAllByText("09")).toHaveLength(2);
    expect(screen.getByText("未完成")).toBeTruthy();
    expect(document.querySelectorAll('[data-slot="step-status"]')).toHaveLength(0);
    expect(document.querySelector<HTMLElement>('[aria-current="step"]')?.dataset.state).toBe(
      "inProgress"
    );
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("updates business states, labels, grouped descriptions and connectors from props", () => {
    const ref = createRef<HTMLOListElement>();
    const items: StepItem<"error" | "notStarted">[] = [
      { ...stages[0]!, status: "error" },
      stages[1]!,
    ];
    const { rerender } = render(
      <ConfigProvider locale={enUS}>
        <Steps ref={ref} orientation="vertical" items={items} />
      </ConfigProvider>
    );
    expect(ref.current).toBe(screen.getByRole("list", { name: "Progress" }));
    expect(screen.getByText("Failed").dataset.slot).toBe("step-status");
    expect(screen.getByText("Description 1")).toBeTruthy();
    rerender(
      <ConfigProvider locale={enUS}>
        <Steps
          ref={ref}
          orientation="vertical"
          items={[{ ...stages[0]!, status: "inProgress" }, stages[1]!]}
          showConnector={false}
          showDescription={false}
          showStatusLabel={false}
        />
      </ConfigProvider>
    );
    expect(screen.queryByText("Failed")).toBeNull();
    expect(screen.getByText("In Progress")).toBeTruthy();
    expect(ref.current?.querySelector<HTMLElement>('[aria-current="step"]')?.dataset.state).toBe(
      "inProgress"
    );
    expect(
      ref.current?.querySelector(
        '[data-slot="step-status"], [data-slot="step-description"], [data-slot="step-connector"]'
      )
    ).toBeNull();
  });

  it("has no structural accessibility violations", async () => {
    const { container } = render(
      <Steps orientation="vertical" items={[{ ...stages[0]!, status: "inProgress" }, stages[1]!]} />
    );
    await expectNoA11yViolations(container);
  });
});
