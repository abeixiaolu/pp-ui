/// <reference types="vite-plus/client" />

declare module "*.mdx" {
  import type { ComponentType } from "react";
  import type { DocFrontmatter, MdxComponentProps, TocItem } from "@/mdx/types";

  export const frontmatter: DocFrontmatter;
  export const toc: TocItem[];
  export const rawText: string;
  export const rawMarkdown: string;
  const MDXContent: ComponentType<MdxComponentProps>;
  export default MDXContent;
}

declare module "virtual:palm-api-types" {
  import type { ApiDocTable } from "@/mdx/types";
  export const API_TYPE_TABLES: Record<string, ApiDocTable[]>;
}
