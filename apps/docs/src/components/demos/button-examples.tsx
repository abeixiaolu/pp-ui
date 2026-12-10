import { useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { Button, ButtonGroup } from "@palmpay/ui";
import { ArrowRight, Plus, Search, Trash2 } from "lucide-react";
import { DemoBox } from "@/components/demo-box";

const COPY = {
  zh: {
    variants: "变体",
    sizes: "尺寸",
    iconButtons: "纯图标",
    withIcon: "前置 / 后置图标",
    loading: "加载中",
    block: "撑满宽度",
    asLink: "渲染为链接",
    disabled: "禁用",
    group: "按钮组",
    lead: "下面覆盖 Button 当前支持的能力：层级、尺寸、图标、loading、block、链接、禁用与成组。",
    sizeNote: "高度对应 `--control-lg` 40px、`--control-md` 34px、`--control-sm` 24px，默认 `md`。",
    iconSizeNote: "纯图标按钮沿用同一套高度，并呈正方形；需提供可访问名称。",
    loadingNote: "用上方按钮切换 loading。纯文字会过渡变宽再收回；有前置图标或纯图标时宽度不变；后置图标保留。",
    blockNote: "表单底部或窄栏主按钮可用 `block` 撑满容器。",
    asLinkNote: "`disabled` 或 `loading` 时去掉跳转，键盘 Enter / Space 也不会触发。",
    groupNote: "并排按钮继续用 `ButtonGroup`，不塞进 Button API。",
    save: "保存",
    search: "搜索",
    delete: "删除",
    submit: "提交",
    openLink: "打开链接",
    disabledLink: "禁用链接",
    loadingLink: "加载中链接",
  },
  en: {
    variants: "Variants",
    sizes: "Sizes",
    iconButtons: "Icon only",
    withIcon: "Leading / trailing icons",
    loading: "Loading",
    block: "Full width",
    asLink: "Render as link",
    disabled: "Disabled",
    group: "Button group",
    lead: "These demos cover what Button supports today: hierarchy, size, icons, loading, block, links, disabled, and grouping.",
    sizeNote: "Heights map to `--control-lg` 40px, `--control-md` 34px, and `--control-sm` 24px. Default is `md`.",
    iconSizeNote: "Icon-only buttons reuse the same heights and become square. Provide an accessible name.",
    loadingNote:
      "Use the toggle above. Text-only expands and collapses with a transition; leading-icon and icon-only keep width; trailing icons stay.",
    blockNote: "Use `block` for full-width primary actions in forms or narrow columns.",
    asLinkNote: "When `disabled` or `loading`, navigation is removed and Enter / Space do nothing.",
    groupNote: "Side-by-side buttons stay on `ButtonGroup`. It is not part of the Button API.",
    save: "Save",
    search: "Search",
    delete: "Delete",
    submit: "Submit",
    openLink: "Open link",
    disabledLink: "Disabled link",
    loadingLink: "Loading link",
  },
} as const;

function useDocsLocale(): "zh" | "en" {
  const pathname = useLocation().pathname;
  if (pathname.startsWith("/en")) return "en";
  if (pathname.startsWith("/zh")) return "zh";
  if (typeof document !== "undefined" && document.documentElement.lang.startsWith("en")) {
    return "en";
  }
  return "zh";
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-wrap items-center justify-center gap-3">{children}</div>;
}

function LoadingDemos({
  locale,
  labels,
}: {
  locale: "zh" | "en";
  labels: (typeof COPY)["zh"] | (typeof COPY)["en"];
}) {
  const [loading, setLoading] = useState(false);
  const toggleLabel = locale === "zh" ? (loading ? "结束 loading" : "开始 loading") : loading ? "Stop loading" : "Start loading";

  const textCode =
    locale === "zh"
      ? `<Button loading={loading}>保存</Button>
<Button variant="outline" loading={loading}>
  <Plus data-icon="inline-start" />
  新建
  <ArrowRight data-icon="inline-end" />
</Button>
<Button variant="secondary" loading={loading} aria-label="Add">
  <Plus />
</Button>`
      : `<Button loading={loading}>Save</Button>
<Button variant="outline" loading={loading}>
  <Plus data-icon="inline-start" />
  Create
  <ArrowRight data-icon="inline-end" />
</Button>
<Button variant="secondary" loading={loading} aria-label="Add">
  <Plus />
</Button>`;

  return (
    <div className="flex flex-col gap-3">
      <Row>
        <Button variant="outline" onClick={() => setLoading((v) => !v)}>
          {toggleLabel}
        </Button>
      </Row>
      <DemoBox code={textCode}>
        <Row>
          <Button loading={loading}>{labels.save}</Button>
          <Button variant="outline" loading={loading}>
            <Plus data-icon="inline-start" />
            {locale === "zh" ? "新建" : "Create"}
            <ArrowRight data-icon="inline-end" />
          </Button>
          <Button variant="secondary" loading={loading} aria-label="Add">
            <Plus />
          </Button>
        </Row>
      </DemoBox>
    </div>
  );
}

export function ButtonExamples() {
  const locale = useDocsLocale();
  const t = COPY[locale];

  return (
    <div className="flex flex-col gap-8">
      <p>{t.lead}</p>

      <section className="flex flex-col gap-3">
        <h2>{t.variants}</h2>
        <DemoBox
          code={`<Button>Default</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Destructive</Button>
<Button variant="link">Link</Button>`}
        >
          <Row>
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Link</Button>
          </Row>
        </DemoBox>
      </section>

      <section className="flex flex-col gap-3">
        <h2>{t.sizes}</h2>
        <p>{t.sizeNote}</p>
        <DemoBox
          code={`<Button size="lg">Large (40px)</Button>
<Button size="md">Medium (34px)</Button>
<Button size="sm">Small (24px)</Button>`}
        >
          <Row>
            <Button size="lg">Large (40px)</Button>
            <Button size="md">Medium (34px)</Button>
            <Button size="sm">Small (24px)</Button>
          </Row>
        </DemoBox>
      </section>

      <section className="flex flex-col gap-3">
        <h2>{t.iconButtons}</h2>
        <p>{t.iconSizeNote}</p>
        <DemoBox
          code={`<Button size="lg" aria-label="Add"><Plus /></Button>
<Button size="md" aria-label="Add"><Plus /></Button>
<Button size="sm" aria-label="Add"><Plus /></Button>`}
        >
          <Row>
            <Button size="lg" aria-label="Add">
              <Plus />
            </Button>
            <Button size="md" aria-label="Add">
              <Plus />
            </Button>
            <Button size="sm" aria-label="Add">
              <Plus />
            </Button>
          </Row>
        </DemoBox>
      </section>

      <section className="flex flex-col gap-3">
        <h2>{t.withIcon}</h2>
        <DemoBox
          code={
            locale === "zh"
              ? `<Button>
  <Plus data-icon="inline-start" />
  新建
</Button>
<Button variant="outline">
  搜索
  <Search data-icon="inline-end" />
</Button>`
              : `<Button>
  <Plus data-icon="inline-start" />
  Create
</Button>
<Button variant="outline">
  Search
  <Search data-icon="inline-end" />
</Button>`
          }
        >
          <Row>
            <Button>
              <Plus data-icon="inline-start" />
              {locale === "zh" ? "新建" : "Create"}
            </Button>
            <Button variant="outline">
              {locale === "zh" ? "搜索" : "Search"}
              <Search data-icon="inline-end" />
            </Button>
          </Row>
        </DemoBox>
      </section>

      <section className="flex flex-col gap-3">
        <h2>{t.loading}</h2>
        <p>{t.loadingNote}</p>
        <LoadingDemos locale={locale} labels={t} />
      </section>

      <section className="flex flex-col gap-3">
        <h2>{t.block}</h2>
        <p>{t.blockNote}</p>
        <DemoBox
          code={
            locale === "zh"
              ? `<Button block>提交</Button>
<Button block variant="outline">取消</Button>`
              : `<Button block>Submit</Button>
<Button block variant="outline">Cancel</Button>`
          }
        >
          <div className="mx-auto flex w-full max-w-xs flex-col gap-3">
            <Button block>{locale === "zh" ? "提交" : "Submit"}</Button>
            <Button block variant="outline">
              {locale === "zh" ? "取消" : "Cancel"}
            </Button>
          </div>
        </DemoBox>
      </section>

      <section className="flex flex-col gap-3">
        <h2>{t.asLink}</h2>
        <p>{t.asLinkNote}</p>
        <DemoBox
          code={
            locale === "zh"
              ? `<Button render={<a href="#variants" />} nativeButton={false}>
  打开链接
  <ArrowRight data-icon="inline-end" />
</Button>
<Button render={<a href="#variants" />} nativeButton={false} disabled>
  禁用链接
</Button>
<Button render={<a href="#variants" />} nativeButton={false} loading>
  加载中链接
</Button>`
              : `<Button render={<a href="#variants" />} nativeButton={false}>
  Open link
  <ArrowRight data-icon="inline-end" />
</Button>
<Button render={<a href="#variants" />} nativeButton={false} disabled>
  Disabled link
</Button>
<Button render={<a href="#variants" />} nativeButton={false} loading>
  Loading link
</Button>`
          }
        >
          <Row>
            <Button render={<a href="#variants" />} nativeButton={false}>
              {t.openLink}
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button render={<a href="#variants" />} nativeButton={false} disabled>
              {t.disabledLink}
            </Button>
            <Button render={<a href="#variants" />} nativeButton={false} loading>
              {t.loadingLink}
            </Button>
          </Row>
        </DemoBox>
      </section>

      <section className="flex flex-col gap-3">
        <h2>{t.disabled}</h2>
        <DemoBox
          code={`<Button disabled>Default</Button>
<Button variant="secondary" disabled>Secondary</Button>
<Button variant="outline" disabled>Outline</Button>
<Button variant="destructive" disabled>Destructive</Button>`}
        >
          <Row>
            <Button disabled>Default</Button>
            <Button variant="secondary" disabled>
              Secondary
            </Button>
            <Button variant="outline" disabled>
              Outline
            </Button>
            <Button variant="destructive" disabled>
              Destructive
            </Button>
          </Row>
        </DemoBox>
      </section>

      <section className="flex flex-col gap-3">
        <h2>{t.group}</h2>
        <p>{t.groupNote}</p>
        <DemoBox
          code={
            locale === "zh"
              ? `<ButtonGroup>
  <Button variant="outline">左</Button>
  <Button variant="outline">中</Button>
  <Button variant="outline">右</Button>
</ButtonGroup>`
              : `<ButtonGroup>
  <Button variant="outline">Left</Button>
  <Button variant="outline">Center</Button>
  <Button variant="outline">Right</Button>
</ButtonGroup>`
          }
        >
          <Row>
            <ButtonGroup>
              <Button variant="outline">{locale === "zh" ? "左" : "Left"}</Button>
              <Button variant="outline">{locale === "zh" ? "中" : "Center"}</Button>
              <Button variant="outline">{locale === "zh" ? "右" : "Right"}</Button>
            </ButtonGroup>
            <ButtonGroup>
              <Button variant="outline" aria-label={t.search}>
                <Search />
              </Button>
              <Button variant="outline" aria-label={t.delete}>
                <Trash2 />
              </Button>
            </ButtonGroup>
          </Row>
        </DemoBox>
      </section>
    </div>
  );
}
