/**
 * jsdom 没有实现 Element.getAnimations()，而 Base UI 的动画辅助函数会调用它
 * （例如 ScrollArea / Popup 的过渡状态判断）。补一个空实现，让测试环境不抛错。
 */
if (typeof Element !== "undefined" && typeof Element.prototype.getAnimations !== "function") {
  Element.prototype.getAnimations = () => [];
}
