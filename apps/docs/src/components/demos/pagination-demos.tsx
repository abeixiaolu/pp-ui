"use client";

import { useState } from "react";
import { Pagination } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { useState } from "react";
import { Pagination } from "@palmpay/ui";

export function PaginationBasicDemo() {
  const [page, setPage] = useState(1);

  return <Pagination page={page} totalPages={12} onPageChange={setPage} />;
}`;

export function PaginationBasicDemo() {
  const [page, setPage] = useState(1);

  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-col items-center gap-3">
        <Pagination page={page} totalPages={12} onPageChange={setPage} />
        <span className="text-pp-sm tabular-nums text-assist">当前第 {page} / 12 页</span>
      </div>
    </DemoBox>
  );
}
