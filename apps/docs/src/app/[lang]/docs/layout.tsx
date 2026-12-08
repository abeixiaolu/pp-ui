import type { ReactNode } from "react";
import type * as PageTree from "fumadocs-core/page-tree";
import { FluidDocsShell, type NavGroup, type NavItem } from "@/components/fluid-docs-shell";
import { source } from "@/lib/source";

function nodeNameToString(name: ReactNode): string {
  if (typeof name === "string") return name;
  if (typeof name === "number") return String(name);
  return "";
}

function serializeTreeToGroups(tree: PageTree.Root, locale: "zh" | "en"): NavGroup[] {
  const groups: NavGroup[] = [];
  let rootItems: NavItem[] = [];

  const flushRoot = () => {
    if (rootItems.length > 0) {
      groups.push({
        label: locale === "en" ? "Overview" : "概览",
        items: rootItems,
      });
      rootItems = [];
    }
  };

  for (const node of tree.children) {
    if (node.type === "page") {
      rootItems.push({
        title: nodeNameToString(node.name),
        url: node.url,
      });
    } else if (node.type === "folder") {
      flushRoot();
      const folderItems: NavItem[] = [];
      if (node.index) {
        folderItems.push({
          title: nodeNameToString(node.index.name),
          url: node.index.url,
        });
      }
      for (const child of node.children) {
        if (child.type === "page") {
          folderItems.push({
            title: nodeNameToString(child.name),
            url: child.url,
          });
        }
      }
      if (folderItems.length > 0) {
        groups.push({
          label: nodeNameToString(node.name),
          items: folderItems,
        });
      }
    }
  }

  flushRoot();
  return groups;
}

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  const locale = lang === "en" ? "en" : "zh";
  const tree = source.getPageTree(locale);
  const groups = serializeTreeToGroups(tree, locale);

  return (
    <FluidDocsShell locale={locale} groups={groups}>
      {children}
    </FluidDocsShell>
  );
}
