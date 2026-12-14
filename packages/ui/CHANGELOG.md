# @palmpay/ui

## 0.2.0

### Minor Changes

- d5a6f0e: 新增 DatePicker / DateRangePicker / DateCalendar 日期选择组件：基于 Base UI Popover + react-day-picker + date-fns，支持受控 / 非受控、手动输入（含紧凑格式）、快捷预设、范围草稿态与二次确认、maxSpanDays、跨周跨月的 fluid hover 范围预览色带，以及今天标记。
- 9ce6065: 新增 Input 输入框，覆盖默认、悬停、聚焦、失焦与禁用态。
- 3c30056: 新增 Switch 开关，覆盖开启、关闭、悬停与禁用态。
- f6c69a6: 重构 Tooltip：新增 content 形式 API 与 TooltipGroup 共享气泡（组内横移滑动、标签交叉淡入淡出）、TooltipShortcut 反色键帽、TooltipPortalContainer 与 followCursor；保留原分体式 Tooltip / TooltipTrigger / TooltipContent 以兼容既有用法。
