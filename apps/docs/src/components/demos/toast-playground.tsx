"use client";

import { useCallback, useState } from "react";
import { Button, Toaster, createToastManager, type ToastPosition } from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

type ToastKind = "default" | "success" | "info" | "warning" | "error" | "loading";

const KINDS: ToastKind[] = ["default", "success", "info", "warning", "error", "loading"];

const POSITIONS: ToastPosition[] = [
  "top",
  "top-left",
  "top-right",
  "bottom",
  "bottom-left",
  "bottom-right",
];

/** 时长档位，`never` 表示不自动关闭（timeout 为 0） */
type ToastDuration = "1s" | "3s" | "5s" | "never";

const DURATIONS: ToastDuration[] = ["1s", "3s", "5s", "never"];

const TIMEOUTS: Record<ToastDuration, number> = { "1s": 1000, "3s": 3000, "5s": 5000, never: 0 };

const TITLES: Record<ToastKind, string> = {
  default: "草稿已自动保存",
  success: "提交成功",
  info: "已同步最新配置",
  warning: "额度即将用尽",
  error: "支付失败",
  loading: "正在导出报表…",
};

const DESCRIPTION = "共 12 笔订单待财务确认，请在今日 18:00 前处理。";

function buildCode({
  kind,
  position,
  duration,
  withDescription,
}: {
  kind: ToastKind;
  position: ToastPosition;
  duration: ToastDuration;
  withDescription: boolean;
}) {
  const method = kind === "default" ? "add" : kind;
  const fields = [
    `    title: "${TITLES[kind]}",`,
    ...(withDescription ? [`    description: "${DESCRIPTION}",`] : []),
    `    timeout: ${TIMEOUTS[duration]},`,
  ];

  return `const [manager] = useState(() => createToastManager());

<Toaster toastManager={manager} position="${position}" />
<Button
  variant="outline"
  onClick={() =>
    manager.${method}({
${fields.join("\n")}
    })
  }
>
  显示提示
</Button>`;
}

export function ToastPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [manager] = useState(() => createToastManager());
  const [kind, setKind] = useState<ToastKind>("success");
  const [position, setPosition] = useState<ToastPosition>("top");
  const [duration, setDuration] = useState<ToastDuration>("3s");
  const [withDescription, setWithDescription] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);

  const handleShuffle = useCallback(() => {
    setKind(pickRandom(KINDS));
    setPosition(pickRandom(POSITIONS));
    setDuration(pickRandom(DURATIONS));
    setWithDescription(pickRandomBool());
  }, []);

  // 命令式触发：改变控件不会自动弹出，需点击按钮
  const fire = () => {
    const options = {
      title: TITLES[kind],
      description: withDescription ? DESCRIPTION : undefined,
      timeout: TIMEOUTS[duration],
    };
    if (kind === "default") manager.add(options);
    else manager[kind](options);
  };

  const sections: PlaygroundSection[] = [
    {
      id: "toast",
      rows: [
        buildSelectRow({
          id: "type",
          label: "Type",
          value: kind,
          options: KINDS,
          onChange: setKind,
          onOpenChange: setPopupOpen,
        }),
        buildSelectRow({
          id: "position",
          label: "Position",
          value: position,
          options: POSITIONS,
          onChange: setPosition,
          onOpenChange: setPopupOpen,
        }),
        buildSelectRow({
          id: "duration",
          label: "Duration",
          value: duration,
          options: DURATIONS,
          onChange: setDuration,
          onOpenChange: setPopupOpen,
        }),
        buildToggleRow({
          id: "description",
          label: "Description",
          checked: withDescription,
          onChange: setWithDescription,
        }),
      ],
    },
  ];

  return (
    <DocsPlayground
      code={buildCode({ kind, position, duration, withDescription })}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[kind, position, duration, withDescription]}
      popupOpen={popupOpen}
      minHeightClass="min-h-[200px]"
    >
      <Toaster toastManager={manager} position={position} />
      <Button variant="outline" onClick={fire}>
        显示提示
      </Button>
    </DocsPlayground>
  );
}
