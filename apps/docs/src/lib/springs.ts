// 位移用的弹簧。高亮在条目之间滑动用 fast。
export const spring = {
  fast: {
    type: "spring" as const,
    duration: 0.08,
    bounce: 0,
    exit: { duration: 0.06 },
  },
} as const;
