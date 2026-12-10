import type { ComponentPropsWithoutRef, ComponentType } from "react";
import { Link } from "@tanstack/react-router";
import { ScrollArea } from "@palmpay/ui";
import { ApiTable, type ApiTableProps } from "@/components/api-table";
import { DemoBox } from "@/components/demo-box";
import {
  AlertBasicDemo,
  BadgeBasicDemo,
  BadgeSizesAndIconsDemo,
  BadgeTonesMatrixDemo,
  BadgeVariantsDemo,
  ButtonDensityDemo,
  ButtonIconsDemo,
  ButtonLoadingDemo,
  ButtonPlaygroundDemo,
  ButtonSizesDemo,
  ButtonVariantsDemo,
  CardBasicDemo,
  CheckboxBasicDemo,
  CheckboxGroupDemo,
  ComboboxBasicDemo,
  ComboboxMultipleDemo,
  CommandMenuDialogDemo,
  CommandMenuInlineDemo,
  DatePickerBasicDemo,
  DialogBasicDemo,
  DialogControlledDemo,
  DialogSizesDemo,
  DrawerBasicDemo,
  DropdownMenuBasicDemo,
  EmptyBasicDemo,
  FieldBasicDemo,
  InputOverviewDemo,
  InputPlaygroundDemo,
  KbdBasicDemo,
  KbdButtonDemo,
  KbdSizesDemo,
  KbdVariantsDemo,
  NumberInputBasicDemo,
  PaginationBasicDemo,
  StepsPlaygroundDemo,
  StepsIconDemo,
  StepsSingleDemo,
  PopoverBasicDemo,
  SkeletonBasicDemo,
  SwitchDensityDemo,
  SwitchSizesDemo,
  SwitchStatesDemo,
  RadioStatesDemo,
  RadioGroupsDemo,
  RadioCardsDemo,
  ScrollAreaBasicDemo,
  ScrollAreaBothDemo,
  ScrollAreaFadeDemo,
  ScrollAreaHorizontalDemo,
  SelectBasicDemo,
  SelectGroupsDemo,
  TabsDensityDemo,
  TabsOrientationDemo,
  TabsSizesDemo,
  TabsVariantsDemo,
  TextareaDensityDemo,
  TextareaResizeDemo,
  TextareaSizesDemo,
  TextareaStatesDemo,
  ToastActionDemo,
  ToastBasicDemo,
  ToastPositionDemo,
  ToastTonesDemo,
  TooltipBasicDemo,
  TooltipGroupDemo,
  TooltipShortcutDemo,
  TooltipSidesDemo,
  IconGallery,
  ThemeShowcase,
  TokenSwatches,
} from "@/components/demos";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";
import { CodeBlock } from "@/mdx/code-block";

function HeadingWithAnchor({
  as: Tag,
  id,
  locale,
  children,
  ...props
}: ComponentPropsWithoutRef<"h2"> & { as: "h2" | "h3"; locale: "zh" | "en" }) {
  const { showToast } = useDocsSettings();

  const handleAnchorClick = () => {
    if (!id || typeof window === "undefined") return;
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    void copyToClipboard(url).then((ok) => {
      if (ok) {
        showToast({
          key: "#",
          label: locale === "zh" ? "已复制章节链接" : "Section link copied",
          durationMs: 1500,
        });
      }
    });
  };

  return (
    <Tag id={id} {...props} className="group relative flex items-center gap-1.5">
      {id ? (
        <a
          href={`#${id}`}
          onClick={handleAnchorClick}
          title={locale === "zh" ? "点击复制章节链接" : "Click to copy section link"}
          className="no-underline hover:underline hover:decoration-[var(--ff-hairline-strong)]"
        >
          {children}
          <span
            aria-hidden="true"
            className="text-site-caption ml-1.5 font-mono text-primary opacity-0 transition-opacity duration-100 group-hover:opacity-100"
          >
            #
          </span>
        </a>
      ) : (
        children
      )}
    </Tag>
  );
}

function MdxLink({ href = "", children, ...props }: ComponentPropsWithoutRef<"a">) {
  const isExternal = /^https?:\/\//.test(href);
  const isHash = href.startsWith("#");
  const isAsset = href === "/llms.txt";

  if (isExternal || isHash || isAsset) {
    return (
      <a
        href={href}
        target={isExternal || isAsset ? "_blank" : undefined}
        rel={isExternal || isAsset ? "noreferrer" : undefined}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={href as never} {...(props as Record<string, unknown>)}>
      {children}
    </Link>
  );
}

function MdxTable({ children, ...props }: ComponentPropsWithoutRef<"table">) {
  return (
    <ScrollArea
      orientation="horizontal"
      className="typeset-scroll w-full min-w-0"
      viewportClassName="scroll-fade-x"
    >
      <table {...props} className="m-0 min-w-[520px]">
        {children}
      </table>
    </ScrollArea>
  );
}

export function createMdxComponents(locale: "zh" | "en"): Record<string, ComponentType<any>> {
  return {
    h2: (props: ComponentPropsWithoutRef<"h2">) => (
      <HeadingWithAnchor as="h2" locale={locale} {...props} />
    ),
    h3: (props: ComponentPropsWithoutRef<"h3">) => (
      <HeadingWithAnchor as="h3" locale={locale} {...props} />
    ),
    a: MdxLink,
    pre: (props: ComponentPropsWithoutRef<"pre">) => <CodeBlock {...props} locale={locale} />,
    table: MdxTable,
    DemoBox,
    ButtonPlaygroundDemo,
    ButtonVariantsDemo,
    ButtonSizesDemo,
    ButtonIconsDemo,
    ButtonLoadingDemo,
    ButtonDensityDemo,
    InputOverviewDemo,
    InputPlaygroundDemo,
    SwitchDensityDemo,
    SwitchSizesDemo,
    SwitchStatesDemo,
    RadioStatesDemo,
    RadioGroupsDemo,
    RadioCardsDemo,
    ScrollAreaBasicDemo,
    ScrollAreaHorizontalDemo,
    ScrollAreaBothDemo,
    ScrollAreaFadeDemo,
    KbdBasicDemo,
    KbdVariantsDemo,
    KbdSizesDemo,
    KbdButtonDemo,
    TooltipBasicDemo,
    TooltipSidesDemo,
    TooltipShortcutDemo,
    TooltipGroupDemo,
    TabsVariantsDemo,
    TabsSizesDemo,
    TabsOrientationDemo,
    TabsDensityDemo,
    DialogBasicDemo,
    DialogSizesDemo,
    DialogControlledDemo,
    BadgeBasicDemo,
    BadgeVariantsDemo,
    BadgeTonesMatrixDemo,
    BadgeSizesAndIconsDemo,
    ToastBasicDemo,
    ToastTonesDemo,
    ToastActionDemo,
    ToastPositionDemo,
    CommandMenuInlineDemo,
    CommandMenuDialogDemo,
    CheckboxBasicDemo,
    CheckboxGroupDemo,
    TextareaDensityDemo,
    TextareaResizeDemo,
    TextareaSizesDemo,
    TextareaStatesDemo,
    FieldBasicDemo,
    NumberInputBasicDemo,
    DatePickerBasicDemo,
    CardBasicDemo,
    AlertBasicDemo,
    EmptyBasicDemo,
    SkeletonBasicDemo,
    PaginationBasicDemo,
    StepsPlaygroundDemo,
    StepsIconDemo,
    StepsSingleDemo,
    PopoverBasicDemo,
    DropdownMenuBasicDemo,
    DrawerBasicDemo,
    SelectBasicDemo,
    SelectGroupsDemo,
    ComboboxBasicDemo,
    ComboboxMultipleDemo,
    IconGallery,
    ThemeShowcase,
    TokenSwatches,
    AutoTypeTable: (props: ApiTableProps) => <ApiTable {...props} lang={locale} />,
  };
}
