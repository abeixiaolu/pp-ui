"use client";

import * as React from "react";
import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { usePopupContainer } from "../../hooks/use-popup-container";
import { mergeRefs } from "../../lib/merge-refs";
import { isDisabledRow } from "../../lib/popup";
import { useFluidHover } from "../../primitives/useFluidHover";
import {
  focusFluidHoverItem,
  useFluidHoverTriggerBar,
} from "../../primitives/use-fluid-hover-keyboard";
import {
  FluidHoverListProvider,
  useFluidHoverListItem,
} from "../../primitives/use-fluid-hover-list-context";
import { FluidHoverHighlight } from "../../primitives/fluid-hover-highlight";

import { IconSlot } from "../../config/icon-context";

function NavigationMenu({
  align = "start",
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Root.Props & Pick<NavigationMenuPrimitive.Positioner.Props, "align">) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      className={cn(
        "max-w-max group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
        className
      )}
      {...props}
    >
      {children}
      <NavigationMenuPositioner align={align} />
    </NavigationMenuPrimitive.Root>
  );
}

function NavigationMenuList({
  className,
  children,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.List>) {
  const barRef = React.useRef<HTMLDivElement>(null);
  const hover = useFluidHover(barRef, { axis: "x", isItemDisabled: isDisabledRow });
  const { ref: barSyncRef, ...barHandlers } = useFluidHoverTriggerBar(barRef, hover);
  // 高亮放在 ul 外的包裹层里，保持 ul 只含 li
  return (
    <div ref={mergeRefs(barRef, barSyncRef)} className="relative" {...barHandlers}>
      <FluidHoverHighlight hover={hover} className="rounded-control bg-fill-secondary z-0" />
      <FluidHoverListProvider registerItem={hover.registerItem}>
        <NavigationMenuPrimitive.List
          data-slot="navigation-menu-list"
          className={cn("gap-0 group flex flex-1 list-none items-center justify-center", className)}
          {...props}
        >
          {children}
        </NavigationMenuPrimitive.List>
      </FluidHoverListProvider>
    </div>
  );
}

function NavigationMenuItem({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.Item>) {
  return (
    <NavigationMenuPrimitive.Item
      data-slot="navigation-menu-item"
      className={cn("relative", className)}
      {...props}
    />
  );
}

const navigationMenuTriggerStyle = cva(
  "focus-visible:ring-primary/50 rounded-control px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:outline-1 disabled:opacity-50 group/navigation-menu-trigger relative z-10 inline-flex h-9 w-max items-center justify-center outline-none disabled:pointer-events-none"
);

function NavigationMenuTrigger({
  className,
  children,
  ref,
  ...props
}: NavigationMenuPrimitive.Trigger.Props) {
  const itemRef = React.useRef<HTMLButtonElement>(null);
  const index = useFluidHoverListItem(itemRef);
  return (
    <NavigationMenuPrimitive.Trigger
      ref={mergeRefs(itemRef, ref)}
      data-slot="navigation-menu-trigger"
      data-fluid-hover-index={index}
      className={cn(navigationMenuTriggerStyle(), "group", className)}
      {...props}
    >
      {children}{" "}
      <IconSlot
        name="chevron-down"
        className="relative top-px ml-1 size-3 transition duration-slow group-data-open/navigation-menu-trigger:rotate-180 group-data-popup-open/navigation-menu-trigger:rotate-180"
        aria-hidden="true"
      />
    </NavigationMenuPrimitive.Trigger>
  );
}

function NavigationMenuContent({
  className,
  children,
  ref,
  ...props
}: NavigationMenuPrimitive.Content.Props) {
  // 内容在 React 树上位于顶栏列表之内，需自建列表，链接才不会注册到顶栏
  const contentRef = React.useRef<HTMLDivElement>(null);
  const hover = useFluidHover(contentRef, {
    axis: "xy",
    isItemDisabled: isDisabledRow,
    gapClick: false,
  });
  const { handlers } = hover;
  return (
    <NavigationMenuPrimitive.Content
      ref={mergeRefs(contentRef, ref)}
      onMouseEnter={handlers.onMouseEnter}
      onMouseMove={handlers.onMouseMove}
      onMouseLeave={handlers.onMouseLeave}
      onFocus={focusFluidHoverItem(hover.setActiveIndex)}
      data-slot="navigation-menu-content"
      className={cn(
        "data-[motion^=from-]:animate-in data-[motion^=to-]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out data-[motion=from-end]:slide-in-from-right-52 data-[motion=from-start]:slide-in-from-left-52 data-[motion=to-end]:slide-out-to-right-52 data-[motion=to-start]:slide-out-to-left-52 group-data-[viewport=false]/navigation-menu:bg-elevated group-data-[viewport=false]/navigation-menu:text-default group-data-[viewport=false]/navigation-menu:data-open:animate-in group-data-[viewport=false]/navigation-menu:data-closed:animate-out group-data-[viewport=false]/navigation-menu:data-closed:zoom-out-95 group-data-[viewport=false]/navigation-menu:data-open:zoom-in-95 group-data-[viewport=false]/navigation-menu:data-open:fade-in-0 group-data-[viewport=false]/navigation-menu:data-closed:fade-out-0 group-data-[viewport=false]/navigation-menu:ring-divider p-2 pr-2.5 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[viewport=false]/navigation-menu:rounded-popup group-data-[viewport=false]/navigation-menu:shadow-popover group-data-[viewport=false]/navigation-menu:ring-1 group-data-[viewport=false]/navigation-menu:duration-slow data-ending-style:data-activation-direction=left:translate-x-[50%] data-ending-style:data-activation-direction=right:translate-x-[-50%] data-starting-style:data-activation-direction=left:translate-x-[-50%] data-starting-style:data-activation-direction=right:translate-x-[50%] h-full w-auto transition-[opacity,transform,translate] duration-slow data-ending-style:opacity-0 data-starting-style:opacity-0 **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none relative",
        className
      )}
      {...props}
    >
      <FluidHoverHighlight hover={hover} className="rounded-sm bg-fill-secondary z-0" />
      <FluidHoverListProvider registerItem={hover.registerItem}>{children}</FluidHoverListProvider>
    </NavigationMenuPrimitive.Content>
  );
}

function NavigationMenuPositioner({
  className,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  ...props
}: NavigationMenuPrimitive.Positioner.Props) {
  const popupContainer = usePopupContainer();

  return (
    <NavigationMenuPrimitive.Portal container={popupContainer}>
      <NavigationMenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className={cn(
          "transition-[top,left,right,bottom] duration-slow ease-[cubic-bezier(0.22,1,0.36,1)] data-[side=bottom]:before:top-[-10px] data-[side=bottom]:before:right-0 data-[side=bottom]:before:left-0 isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-slow data-instant:transition-none",
          className
        )}
        {...props}
      >
        <NavigationMenuPrimitive.Popup className="bg-elevated text-default ring-divider rounded-popup shadow-popover ring-1 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-fast data-starting-style:scale-90 data-starting-style:opacity-0 data-[ending-style]:easing-[ease] xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) transition-[opacity,transform,width,height,scale,translate] duration-slow ease-[cubic-bezier(0.22,1,0.36,1)]">
          <NavigationMenuPrimitive.Viewport className="relative size-full overflow-hidden" />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  );
}

function NavigationMenuLink({ className, ref, ...props }: NavigationMenuPrimitive.Link.Props) {
  const itemRef = React.useRef<HTMLAnchorElement>(null);
  const index = useFluidHoverListItem(itemRef);
  return (
    <NavigationMenuPrimitive.Link
      ref={mergeRefs(itemRef, ref)}
      data-slot="navigation-menu-link"
      data-fluid-hover-index={index}
      className={cn(
        "data-[active=true]:bg-fill-secondary focus-visible:ring-primary/50 relative z-10 flex items-center gap-1.5 rounded-sm p-2 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:outline-1 [&_svg:not([class*='size-'])]:size-4 in-data-[slot=navigation-menu-content]:rounded-sm",
        className
      )}
      {...props}
    />
  );
}

function NavigationMenuIndicator({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.Icon>) {
  return (
    <NavigationMenuPrimitive.Icon
      data-slot="navigation-menu-indicator"
      className={cn(
        "data-[state=visible]:animate-in data-[state=hidden]:animate-out data-[state=hidden]:fade-out data-[state=visible]:fade-in top-full z-1 flex h-1.5 items-end justify-center overflow-hidden",
        className
      )}
      {...props}
    >
      <div className="bg-divider rounded-tl-sm shadow-popover relative top-[60%] h-2 w-2 rotate-45" />
    </NavigationMenuPrimitive.Icon>
  );
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuPositioner,
};
