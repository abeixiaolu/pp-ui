"use client";

import { useCallback, useMemo, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage, IconSlot } from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom } from "./docs-playground";
import { buildSelectRow } from "./playground-rows";

type AvatarSize = "sm" | "default" | "lg";
type AvatarContent = "image" | "text" | "icon";

const SIZES: AvatarSize[] = ["sm", "default", "lg"];
const CONTENTS: AvatarContent[] = ["image", "text", "icon"];

const CONTENT_CODE: Record<AvatarContent, string> = {
  image: '  <AvatarImage src="/avatar/lin-xiaoyu.svg" alt="林晓雨" />',
  text: "  <AvatarFallback>林</AvatarFallback>",
  icon: '  <AvatarFallback aria-label="系统账号">\n    <IconSlot name="info" />\n  </AvatarFallback>',
};

function buildCode(size: AvatarSize, content: AvatarContent) {
  const attrs = size === "default" ? "" : ` size="${size}"`;
  return `<Avatar${attrs}>\n${CONTENT_CODE[content]}\n</Avatar>`;
}

export function AvatarPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [size, setSize] = useState<AvatarSize>("default");
  const [content, setContent] = useState<AvatarContent>("image");
  const [popupOpen, setPopupOpen] = useState(false);

  const code = useMemo(() => buildCode(size, content), [size, content]);

  const handleShuffle = useCallback(() => {
    setSize(pickRandom(SIZES));
    setContent(pickRandom(CONTENTS));
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "avatar",
        rows: [
          buildSelectRow({
            id: "size",
            label: "Size",
            value: size,
            options: SIZES,
            onChange: setSize,
            onOpenChange: setPopupOpen,
          }),
          buildSelectRow({
            id: "content",
            label: "Content",
            value: content,
            options: CONTENTS,
            onChange: setContent,
            onOpenChange: setPopupOpen,
          }),
        ],
      },
    ],
    [size, content]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[size, content]}
      popupOpen={popupOpen}
    >
      <Avatar size={size}>
        {content === "image" ? <AvatarImage src="/avatar/lin-xiaoyu.svg" alt="林晓雨" /> : null}
        {content === "text" ? <AvatarFallback>林</AvatarFallback> : null}
        {content === "icon" ? (
          <AvatarFallback aria-label="系统账号">
            <IconSlot name="info" />
          </AvatarFallback>
        ) : null}
      </Avatar>
    </DocsPlayground>
  );
}
