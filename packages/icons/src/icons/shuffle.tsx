"use client";

import { createIcon } from "../create-icon";

export const ShuffleIcon = createIcon({
  name: "ShuffleIcon",
  viewBox: "0 0 16 16",
  category: "outline",
  attrs: {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  },
  nodes: [
    [
      "g",
      {},
      [
        ["path", { d: "M2.25 4.25 H4 C6.5 4.25 7.5 5.5 8 8 C8.5 10.5 9.5 11.75 12 11.75 H13.75" }],
        ["path", { d: "M2.25 11.75 H4 C5.5 11.75 6.4 11.2 7 10.2" }],
        ["path", { d: "M9 5.8 C9.6 4.8 10.5 4.25 12 4.25 H13.75" }],
        ["path", { d: "M11.5 2 L13.75 4.25 L11.5 6.5" }],
        ["path", { d: "M11.5 9.5 L13.75 11.75 L11.5 14" }],
      ],
    ],
  ],
});
