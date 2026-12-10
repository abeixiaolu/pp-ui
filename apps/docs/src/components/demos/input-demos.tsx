"use client";

import { useState } from "react";
import { InformationIcon, SearchIcon } from "@palmpay/icons";
import { Button, Input, type InputSize, type InputVariant } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const OVERVIEW_CODE = `import { InformationIcon, SearchIcon } from "@palmpay/icons";
import { Input } from "@palmpay/ui";

export function InputOverviewDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <span className="text-pp-sm text-assist">搜索 · 可清空</span>
        <Input
          aria-label="搜索"
          placeholder="搜点什么…"
          leadingIcon={<SearchIcon />}
          defaultValue="PalmPay"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-pp-sm text-assist">后置图标 · 关闭清空</span>
        <Input
          aria-label="邮箱"
          placeholder="name@palmpay.com"
          trailingIcon={<InformationIcon />}
          allowClear={false}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-pp-sm text-assist">校验错误</span>
        <Input aria-label="错误态" invalid defaultValue="这串内容有点不对" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-pp-sm text-assist">只读</span>
        <Input aria-label="只读" readOnly defaultValue="看得到，改不了" />
      </div>
    </div>
  );
}`;

const PLAYGROUND_CODE = `import { useState } from "react";
import { SearchIcon } from "@palmpay/icons";
import { Button, Input, type InputSize, type InputVariant } from "@palmpay/ui";

const VARIANTS = ["outline", "filled", "borderless"] as const;
const SIZES = ["sm", "md", "lg"] as const;

export function InputPlaygroundDemo() {
  const [variant, setVariant] = useState<InputVariant>("outline");
  const [size, setSize] = useState<InputSize>("md");

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">variant</span>
          <div className="flex flex-wrap gap-1">
            {VARIANTS.map((item) => (
              <Button
                key={item}
                size="sm"
                variant={variant === item ? "primary" : "secondary"}
                onClick={() => setVariant(item)}
              >
                {item}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">size</span>
          <div className="flex flex-wrap gap-1">
            {SIZES.map((item) => (
              <Button
                key={item}
                size="sm"
                variant={size === item ? "primary" : "secondary"}
                onClick={() => setSize(item)}
              >
                {item}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <Input
        variant={variant}
        size={size}
        aria-label="文本"
        placeholder="点上面切换外观"
        leadingIcon={<SearchIcon />}
      />
      <Input variant={variant} size={size} aria-label="上传文件" type="file" />
    </div>
  );
}`;

const VARIANTS = ["outline", "filled", "borderless"] as const;
const SIZES = ["sm", "md", "lg"] as const;

export function InputOverviewDemo() {
  return (
    <DemoBox code={OVERVIEW_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">搜索 · 可清空</span>
          <Input
            aria-label="搜索"
            placeholder="搜点什么…"
            leadingIcon={<SearchIcon />}
            defaultValue="PalmPay"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">后置图标 · 关闭清空</span>
          <Input
            aria-label="邮箱"
            placeholder="name@palmpay.com"
            trailingIcon={<InformationIcon />}
            allowClear={false}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">校验错误</span>
          <Input aria-label="错误态" invalid defaultValue="这串内容有点不对" />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">只读</span>
          <Input aria-label="只读" readOnly defaultValue="看得到，改不了" />
        </div>
      </div>
    </DemoBox>
  );
}

export function InputPlaygroundDemo() {
  const [variant, setVariant] = useState<InputVariant>("outline");
  const [size, setSize] = useState<InputSize>("md");

  return (
    <DemoBox code={PLAYGROUND_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-2xl flex-col gap-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-pp-sm text-assist">variant</span>
            <div className="flex flex-wrap gap-1">
              {VARIANTS.map((item) => (
                <Button
                  key={item}
                  size="sm"
                  variant={variant === item ? "primary" : "secondary"}
                  onClick={() => setVariant(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-pp-sm text-assist">size</span>
            <div className="flex flex-wrap gap-1">
              {SIZES.map((item) => (
                <Button
                  key={item}
                  size="sm"
                  variant={size === item ? "primary" : "secondary"}
                  onClick={() => setSize(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
          </div>
        </div>
        <Input
          variant={variant}
          size={size}
          aria-label="文本"
          placeholder="点上面切换外观"
          leadingIcon={<SearchIcon />}
        />
        <Input variant={variant} size={size} aria-label="上传文件" type="file" />
      </div>
    </DemoBox>
  );
}
