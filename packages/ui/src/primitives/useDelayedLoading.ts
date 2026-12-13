"use client";

import { useEffect, useState } from "react";

/**
 * 防抖加载：`loading` 变为 `true` 后延迟 `delay` 毫秒才返回 `true`，避免快接口
 * 闪一下 Loading。若在延迟期内 `loading` 变回 `false`，立即清除定时器，全程
 * 不出现 Loading。组件卸载时同样清理定时器，不会泄漏。
 *
 * 组件只消费布尔结果，不负责渲染；`delay` 缺省 150ms。
 */
export function useDelayedLoading(loading: boolean, delay = 150): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!loading) return;

    const timer = setTimeout(() => setVisible(true), delay);
    // 清理随 loading / delay 变化或卸载触发：取消挂起的定时器，并把结果复位，
    // 保证快接口与卸载都不会残留 Loading 或定时器。
    return () => {
      clearTimeout(timer);
      setVisible(false);
    };
  }, [loading, delay]);

  return visible;
}
