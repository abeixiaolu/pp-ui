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
    open: string;
    selectAll: string;
    clearAll: string;
    remove: string;
    create: string;
    allSelected: string;
  };
  numberInput: {
    increment: string;
    decrement: string;
  };
  pagination: {
    navigation: string;
    previousPage: string;
    nextPage: string;
  };
  datePicker: {
    previousMonth: string;
    nextMonth: string;
    today: string;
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
    open: "展开选项",
    selectAll: "全选",
    clearAll: "清空已选",
    remove: "移除",
    create: "创建「{query}」",
    allSelected: "已全部选中",
  },
  numberInput: {
    increment: "增加",
    decrement: "减少",
  },
  pagination: {
    navigation: "分页导航",
    previousPage: "上一页",
    nextPage: "下一页",
  },
  datePicker: {
    previousMonth: "上个月",
    nextMonth: "下个月",
    today: "今天",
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
    open: "Open options",
    selectAll: "Select all",
    clearAll: "Clear all",
    remove: "Remove",
    create: 'Create "{query}"',
    allSelected: "All items selected",
  },
  numberInput: {
    increment: "Increase value",
    decrement: "Decrease value",
  },
  pagination: {
    navigation: "Pagination",
    previousPage: "Previous page",
    nextPage: "Next page",
  },
  datePicker: {
    previousMonth: "Previous month",
    nextMonth: "Next month",
    today: "Today",
  },
};
