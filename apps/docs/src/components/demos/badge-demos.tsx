"use client";

import type { ReactNode } from "react";
import { Badge } from "@palmpay/ui";
import { AlertCircle, CheckCircle2, Clock, Info, Sparkles } from "lucide-react";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Badge } from "@palmpay/ui";

export function BadgeBasicDemo() {
  return (
    <>
      <Badge>Default</Badge>
      <Badge tone="primary">Primary</Badge>
      <Badge tone="success">Success</Badge>
      <Badge tone="warning">Warning</Badge>
      <Badge tone="error">Error</Badge>
      <Badge tone="info">Info</Badge>
    </>
  );
}`;

const VARIANTS_CODE = `import { Badge } from "@palmpay/ui";

export function BadgeVariantsDemo() {
  return (
    <>
      <Badge variant="subtle" tone="primary">Subtle</Badge>
      <Badge variant="solid" tone="primary">Solid</Badge>
      <Badge variant="outline" tone="primary">Outline</Badge>
      <Badge variant="dot" tone="primary">Dot</Badge>
    </>
  );
}`;

const TONES_MATRIX_CODE = `import { Badge } from "@palmpay/ui";

const TONES = ["neutral", "primary", "success", "warning", "error", "info"] as const;
const VARIANTS = ["subtle", "solid", "outline", "dot"] as const;

export function BadgeTonesMatrixDemo() {
  return (
    <div className="flex flex-col gap-3">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-2">
          {TONES.map((tone) => (
            <Badge key={tone} variant={variant} tone={tone}>
              {tone}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  );
}`;

const SIZES_AND_ICONS_CODE = `import { Badge } from "@palmpay/ui";
import { AlertCircle, CheckCircle2, Clock, Info, Sparkles } from "lucide-react";

export function BadgeSizesAndIconsDemo() {
  return (
    <>
      <Badge size="sm" tone="primary" icon={<Sparkles />}>
        Beta
      </Badge>
      <Badge size="md" tone="success" icon={<CheckCircle2 />}>
        Settled
      </Badge>
      <Badge size="sm" tone="warning" icon={<Clock />}>
        Pending
      </Badge>
      <Badge size="md" tone="error" icon={<AlertCircle />}>
        Failed
      </Badge>
      <Badge size="sm" variant="solid" tone="info" icon={<Info />}>
        12
      </Badge>
    </>
  );
}`;

const TONES = ["neutral", "primary", "success", "warning", "error", "info"] as const;
const VARIANTS = ["subtle", "solid", "outline", "dot"] as const;

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-center gap-3">{children}</div>;
}

export function BadgeBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Badge>Default</Badge>
        <Badge tone="primary">Primary</Badge>
        <Badge tone="success">Success</Badge>
        <Badge tone="warning">Warning</Badge>
        <Badge tone="error">Error</Badge>
        <Badge tone="info">Info</Badge>
      </Row>
    </DemoBox>
  );
}

export function BadgeVariantsDemo() {
  return (
    <DemoBox code={VARIANTS_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Badge variant="subtle" tone="primary">
          Subtle
        </Badge>
        <Badge variant="solid" tone="primary">
          Solid
        </Badge>
        <Badge variant="outline" tone="primary">
          Outline
        </Badge>
        <Badge variant="dot" tone="primary">
          Dot
        </Badge>
      </Row>
    </DemoBox>
  );
}

export function BadgeTonesMatrixDemo() {
  return (
    <DemoBox code={TONES_MATRIX_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-col gap-3">
        {VARIANTS.map((variant) => (
          <div key={variant} className="flex flex-wrap items-center justify-center gap-2">
            {TONES.map((tone) => (
              <Badge key={tone} variant={variant} tone={tone}>
                {tone}
              </Badge>
            ))}
          </div>
        ))}
      </div>
    </DemoBox>
  );
}

export function BadgeSizesAndIconsDemo() {
  return (
    <DemoBox code={SIZES_AND_ICONS_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Badge size="sm" tone="primary" icon={<Sparkles />}>
          Beta
        </Badge>
        <Badge size="md" tone="success" icon={<CheckCircle2 />}>
          Settled
        </Badge>
        <Badge size="sm" tone="warning" icon={<Clock />}>
          Pending
        </Badge>
        <Badge size="md" tone="error" icon={<AlertCircle />}>
          Failed
        </Badge>
        <Badge size="sm" variant="solid" tone="info" icon={<Info />}>
          12
        </Badge>
      </Row>
    </DemoBox>
  );
}
