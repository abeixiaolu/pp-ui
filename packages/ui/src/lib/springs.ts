// 动效分级 Token。每档的值是「进入」过渡——临界阻尼 spring（最大档保留轻微回弹）。
// `.exit` 是配对的「退出」过渡——纯 tween、无回弹、快一档——让关闭读起来干脆，而不是反向回放进入动画。
//
//   transition={spring.fast}                              // 进入
//   exit={{ opacity: 0, transition: spring.fast.exit }}   // 离开
//
// 移动的东西越大，spring 越慢。禁止手写 duration——一律消费分级 Token。
export const spring = {
  fast: {
    type: "spring" as const,
    duration: 0.08,
    bounce: 0,
    exit: { duration: 0.06 },
  },
  // 临界阻尼：体感速度接近带回弹档，但精确落地无过冲——用于短行程与必须落稳的面板/抽屉。
  moderate: {
    type: "spring" as const,
    duration: 0.16,
    bounce: 0,
    exit: { duration: 0.12 },
  },
  slow: {
    type: "spring" as const,
    duration: 0.24,
    bounce: 0.12,
    exit: { duration: 0.16 },
  },
} as const;

// 延迟卸载计时器的兜底时长（ms）：浮层在 onAnimationComplete 前保持 Portal 挂载，
// 但后台节流页可能卡住动画，因此用「退出时长 + 安全缓冲」强制卸载。
// 在此派生，保证计时器与上方 Token 同步。
export const exitFallbackMs = (tier: { exit: { duration: number } }) =>
  Math.round(tier.exit.duration * 1000) + 100;
