// 線上工具允許的匿名計數。頁面、API 與後台共用；不在這裡的動作一律拒收。
const PRICES = ['pay-0', 'pay-19', 'pay-39', 'pay-69'] as const;
export const TOOL_EVENTS = {
  xps: ['load', 'fit', 'export', 'vote', 'want-batch', 'want-quant', 'want-save', 'want-report', ...PRICES],
  uvvis: ['load', 'fit', 'export', 'vote', 'want-urbach', 'want-conc', 'want-save', 'want-report', ...PRICES],
} as const;
