export interface Locale {
  code: string;
  common: {
    confirm: string;
    cancel: string;
    loading: string;
    searchPlaceholder: string;
    empty: string;
    clear: string;
    close: string;
  };
  select: {
    placeholder: string;
    selectAll: string;
    clearAll: string;
    remove: string;
    create: string;
  };
}

export const zhCN: Locale = {
  code: "zh-CN",
  common: {
    confirm: "确定",
    cancel: "取消",
    loading: "加载中…",
    searchPlaceholder: "搜索…",
    empty: "暂无数据",
    clear: "清空",
    close: "关闭",
  },
  select: {
    placeholder: "请选择",
    selectAll: "全选",
    clearAll: "清空已选",
    remove: "移除",
    create: "创建「{query}」",
  },
};

export const enUS: Locale = {
  code: "en-US",
  common: {
    confirm: "Confirm",
    cancel: "Cancel",
    loading: "Loading…",
    searchPlaceholder: "Search…",
    empty: "No data",
    clear: "Clear",
    close: "Close",
  },
  select: {
    placeholder: "Please select",
    selectAll: "Select all",
    clearAll: "Clear all",
    remove: "Remove",
    create: 'Create "{query}"',
  },
};
