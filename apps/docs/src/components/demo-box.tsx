"use client";

import type { ReactNode } from "react";

export function DemoBox({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`not-prose my-4 flex flex-wrap items-center gap-3 rounded-xl border border-edge-normal bg-container p-6 ${className}`}
    >
      {children}
    </div>
  );
}
