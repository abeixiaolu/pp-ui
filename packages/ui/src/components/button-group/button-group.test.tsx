import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { Button } from "../button";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "./button-group";

afterEach(() => {
  cleanup();
});

describe("ButtonGroup structure & behavior", () => {
  it("exposes the group contract and orientation", () => {
    render(
      <ButtonGroup>
        <Button>One</Button>
      </ButtonGroup>
    );
    const group = screen.getByRole("group");
    expect(group.getAttribute("data-slot")).toBe("button-group");
    expect(group.getAttribute("data-orientation")).toBeNull();

    cleanup();

    render(
      <ButtonGroup orientation="vertical">
        <Button>One</Button>
      </ButtonGroup>
    );
    expect(screen.getByRole("group").getAttribute("data-orientation")).toBe("vertical");
  });

  it("renders its children in order inside the group", () => {
    render(
      <ButtonGroup>
        <Button>One</Button>
        <Button>Two</Button>
        <Button>Three</Button>
      </ButtonGroup>
    );
    const group = screen.getByRole("group");
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(["One", "Two", "Three"]);
    for (const button of buttons) {
      expect(group.contains(button)).toBe(true);
    }
  });

  it("passes disabled state through to each child without disabling the group", () => {
    render(
      <ButtonGroup>
        <Button disabled>Locked</Button>
        <Button>Active</Button>
      </ButtonGroup>
    );
    const [locked, active] = screen.getAllByRole("button") as HTMLButtonElement[];
    expect(locked.disabled).toBe(true);
    expect(active.disabled).toBe(false);
    expect(screen.getByRole("group").hasAttribute("disabled")).toBe(false);
  });

  it("invokes each child's click handler", () => {
    const onFirst = vi.fn<() => void>();
    const onSecond = vi.fn<() => void>();
    render(
      <ButtonGroup>
        <Button onClick={onFirst}>First</Button>
        <Button onClick={onSecond}>Second</Button>
      </ButtonGroup>
    );
    const [first, second] = screen.getAllByRole("button");
    fireEvent.click(first);
    fireEvent.click(second);
    expect(onFirst).toHaveBeenCalledTimes(1);
    expect(onSecond).toHaveBeenCalledTimes(1);
  });

  it("does not invoke the handler of a disabled child", () => {
    const onClick = vi.fn<() => void>();
    render(
      <ButtonGroup>
        <Button disabled onClick={onClick}>
          Nope
        </Button>
      </ButtonGroup>
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("ButtonGroupText", () => {
  it("renders a text label node", () => {
    render(<ButtonGroupText>Label</ButtonGroupText>);
    const label = screen.getByText("Label");
    expect(label.tagName.toLowerCase()).toBe("div");
  });
});

describe("ButtonGroupSeparator", () => {
  it("renders a separator element with its slot marker", () => {
    render(<ButtonGroupSeparator data-testid="separator" />);
    const separator = screen.getByTestId("separator");
    expect(separator.getAttribute("data-slot")).toBe("button-group-separator");
  });
});
