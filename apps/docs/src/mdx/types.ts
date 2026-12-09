import type { ComponentType } from "react";

export interface DocFrontmatter {
  title: string;
  description?: string;
  [key: string]: unknown;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface MdxComponentProps {
  components?: Record<string, ComponentType<any>>;
}

export interface CompiledMdxModule {
  default: ComponentType<MdxComponentProps>;
  frontmatter: DocFrontmatter;
  toc: TocItem[];
  rawText: string;
  rawMarkdown: string;
}

export interface ApiPropTag {
  name: string;
  text?: string;
}

export interface ApiPropEntry {
  name: string;
  type: string;
  simplifiedType: string;
  required: boolean;
  deprecated: boolean;
  description: string;
  tags: ApiPropTag[];
}

export interface ApiDocTable {
  name: string;
  entries: ApiPropEntry[];
}
