import type { Tab } from "./types";

const months2026: Tab[] = Array.from({ length: 12 }, (_, i) => {
  const month = i + 1;
  return {
    id: `2026-${String(month).padStart(2, "0")}`,
    label: `Tháng ${month}/2026`,
  };
});

export const TABS: Tab[] = [...months2026, { id: "2027-01", label: "Tháng 1/2027" }];

export const PAGE_SIZE = 10;
export const CURRENT_MONTH = "2026-12";
export const DEFAULT_TAB = CURRENT_MONTH;
