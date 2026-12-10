import { useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@palmpay/ui";
import { FileTextIcon } from "@palmpay/icons";
import { useDocsSettings } from "@/lib/docs-settings";
import { getOrderedPages, type DocLocale } from "@/lib/docs-source";

export function SearchDialog({ locale }: { locale: DocLocale }) {
  const navigate = useNavigate();
  const { searchOpen, setSearchOpen } = useDocsSettings();
  const isZh = locale === "zh";
  const pages = useMemo(() => getOrderedPages(locale), [locale]);

  return (
    <CommandDialog
      open={searchOpen}
      onOpenChange={setSearchOpen}
      title={isZh ? "搜索文档" : "Search docs"}
      description={isZh ? "快速跳转到任意组件或指南页面" : "Jump to any component or guide page"}
    >
      <Command>
        <CommandInput placeholder={isZh ? "搜索文档与组件..." : "Search docs and components..."} />
        <CommandList>
          <CommandEmpty>{isZh ? "未找到匹配页面" : "No results found."}</CommandEmpty>
          <CommandGroup heading={isZh ? "文档页面" : "Documentation"}>
            {pages.map((page) => (
              <CommandItem
                key={page.url}
                value={`${page.frontmatter.title} ${page.slug}`}
                onSelect={() => {
                  setSearchOpen(false);
                  void navigate({ to: page.url as never });
                }}
              >
                <FileTextIcon className="size-4" />
                <span>{page.frontmatter.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
