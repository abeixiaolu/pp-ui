"use client";

import { useMemo } from "react";
import { useConfig } from "../components/config-provider";

/**
 * 解析浮层的挂载容器：读取 `<ConfigProvider getPopupContainer>`，默认 `undefined`
 * 由 Base UI 挂到 `document.body`。SSR / 未配置时返回 undefined，避免渲染期访问 DOM。
 */
export function usePopupContainer(): HTMLElement | undefined {
  const { getPopupContainer } = useConfig();
  return useMemo(() => {
    if (!getPopupContainer || typeof document === "undefined") return undefined;
    try {
      return getPopupContainer();
    } catch {
      return undefined;
    }
  }, [getPopupContainer]);
}
