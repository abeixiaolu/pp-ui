import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../index";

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

describe("shadcn/base components interactive smoke", () => {
  it("toggles Accordion panel on click", () => {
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
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Content A")).toBeDefined();
  });

  it("keeps default-open Accordion content height non-zero on first paint", () => {
    render(
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a">
          <AccordionTrigger>Section Open</AccordionTrigger>
          <AccordionContent>
            <div data-testid="acc-body">Always Visible</div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
    const trigger = screen.getByRole("button", { name: "Section Open" });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Always Visible")).toBeDefined();

    const motionShell = screen.getByTestId("acc-body").parentElement?.parentElement;
    expect(motionShell).toBeTruthy();
    // 首帧目标高度应为 auto（未测到 contentHeight 时），不应被压成 0
    const styleHeight = (motionShell as HTMLElement).style.height;
    expect(styleHeight === "auto" || styleHeight === "" || styleHeight !== "0px").toBe(true);

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("opens Dialog, closes, and reopens", async () => {
    render(
      <Dialog>
        <DialogTrigger render={<Button />}>Open Dialog</DialogTrigger>
        <DialogContent>
          <DialogTitle>Dialog Heading</DialogTitle>
          <DialogClose render={<Button />}>Dismiss</DialogClose>
        </DialogContent>
      </Dialog>
    );
    fireEvent.click(screen.getByRole("button", { name: "Open Dialog" }));
    expect(screen.getByText("Dialog Heading")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitGone("Dialog Heading");

    fireEvent.click(screen.getByRole("button", { name: "Open Dialog" }));
    expect(screen.getByText("Dialog Heading")).toBeDefined();
  });

  it("opens Popover, closes on Escape / outside, and reopens", async () => {
    render(
      <div>
        <button type="button">Outside</button>
        <Popover>
          <PopoverTrigger render={<Button />}>Open Popover</PopoverTrigger>
          <PopoverContent>Popover Body</PopoverContent>
        </Popover>
      </div>
    );
    fireEvent.click(screen.getByRole("button", { name: "Open Popover" }));
    expect(screen.getByText("Popover Body")).toBeDefined();

    // jsdom 下 inert 区域的 pointer 事件不稳定，Esc 与 document 级 pointerDown 双保险
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.pointerDown(document.body);
    await waitGone("Popover Body");

    fireEvent.click(screen.getByRole("button", { name: "Open Popover" }));
    expect(screen.getByText("Popover Body")).toBeDefined();
  });

  it("opens DropdownMenu, closes on Escape / outside, and reopens", async () => {
    render(
      <div>
        <button type="button">Outside</button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button />}>Open Menu</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
    fireEvent.click(screen.getByRole("button", { name: "Open Menu" }));
    expect(screen.getByText("Menu Item")).toBeDefined();

    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.pointerDown(document.body);
    await waitGone("Menu Item");

    fireEvent.click(screen.getByRole("button", { name: "Open Menu" }));
    expect(screen.getByText("Menu Item")).toBeDefined();
  });

  it("opens Select, closes on Escape / outside, and reopens", async () => {
    render(
      <div>
        <button type="button">Outside</button>
        <Select>
          <SelectTrigger aria-label="Fruit">
            <SelectValue placeholder="Pick" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="pear">Pear</SelectItem>
          </SelectContent>
        </Select>
      </div>
    );
    fireEvent.click(screen.getByRole("combobox", { name: "Fruit" }));
    expect(screen.getByRole("option", { name: "Apple" })).toBeDefined();

    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.pointerDown(document.body);
    await waitFor(() => {
      expect(screen.queryByRole("option", { name: "Apple" })).toBeNull();
    });

    fireEvent.click(screen.getByRole("combobox", { name: "Fruit" }));
    expect(screen.getByRole("option", { name: "Apple" })).toBeDefined();
  });

  it("opens Tooltip and closes after leave", async () => {
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<Button />}>Tip Trigger</TooltipTrigger>
          <TooltipContent>Tip Body</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
    const trigger = screen.getByRole("button", { name: "Tip Trigger" });
    fireEvent.pointerMove(trigger);
    fireEvent.focus(trigger);
    await waitFor(() => {
      expect(screen.getByText("Tip Body")).toBeDefined();
    });
    fireEvent.pointerLeave(trigger);
    fireEvent.blur(trigger);
    await waitGone("Tip Body");
  });

  it("toggles Switch and Checkbox states", () => {
    render(
      <div>
        <Switch aria-label="Power" />
        <Checkbox aria-label="Agree" />
      </div>
    );
    const sw = screen.getByRole("switch", { name: "Power" });
    expect(sw.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(sw);
    expect(sw.getAttribute("aria-checked")).toBe("true");

    const cb = screen.getByRole("checkbox", { name: "Agree" });
    expect(cb.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(cb);
    expect(cb.getAttribute("aria-checked")).toBe("true");
  });

  it("selects RadioGroup item", () => {
    render(
      <RadioGroup defaultValue="a">
        <RadioGroupItem value="a" aria-label="Option A" />
        <RadioGroupItem value="b" aria-label="Option B" />
      </RadioGroup>
    );
    const a = screen.getByRole("radio", { name: "Option A" });
    const b = screen.getByRole("radio", { name: "Option B" });
    expect(a.getAttribute("aria-checked")).toBe("true");
    expect(b.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(b);
    expect(b.getAttribute("aria-checked")).toBe("true");
    expect(a.getAttribute("aria-checked")).toBe("false");
  });

  it("switches Tabs and toggles Collapsible", () => {
    render(
      <div>
        <Tabs defaultValue="t1">
          <TabsList>
            <TabsTrigger value="t1">Tab 1</TabsTrigger>
            <TabsTrigger value="t2">Tab 2</TabsTrigger>
          </TabsList>
          <TabsContent value="t1">Panel 1</TabsContent>
          <TabsContent value="t2">Panel 2</TabsContent>
        </Tabs>
        <Collapsible>
          <CollapsibleTrigger render={<Button />}>Toggle Box</CollapsibleTrigger>
          <CollapsibleContent>Hidden Box</CollapsibleContent>
        </Collapsible>
      </div>
    );
    fireEvent.click(screen.getByRole("tab", { name: "Tab 2" }));
    expect(screen.getByText("Panel 2")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Toggle Box" }));
    expect(screen.getByText("Hidden Box")).toBeDefined();
  });
});
