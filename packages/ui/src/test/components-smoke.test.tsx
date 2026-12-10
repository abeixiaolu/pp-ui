import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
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
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../index";

if (typeof window !== "undefined" && typeof window.PointerEvent === "undefined") {
  window.PointerEvent = MouseEvent as unknown as typeof PointerEvent;
}

afterEach(() => {
  cleanup();
});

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

  it("opens Dialog on trigger click", () => {
    render(
      <Dialog>
        <DialogTrigger render={<Button />}>Open Dialog</DialogTrigger>
        <DialogContent>
          <DialogTitle>Dialog Heading</DialogTitle>
        </DialogContent>
      </Dialog>
    );
    fireEvent.click(screen.getByRole("button", { name: "Open Dialog" }));
    expect(screen.getByText("Dialog Heading")).toBeDefined();
  });

  it("opens Popover on trigger click", () => {
    render(
      <Popover>
        <PopoverTrigger render={<Button />}>Open Popover</PopoverTrigger>
        <PopoverContent>Popover Body</PopoverContent>
      </Popover>
    );
    fireEvent.click(screen.getByRole("button", { name: "Open Popover" }));
    expect(screen.getByText("Popover Body")).toBeDefined();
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
