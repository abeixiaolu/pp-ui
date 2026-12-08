export interface Locale {
  code: string;
  common: {
    confirm: string;
    cancel: string;
    loading: string;
    searchPlaceholder: string;
    empty: string;
    clear: string;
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
  },
};
