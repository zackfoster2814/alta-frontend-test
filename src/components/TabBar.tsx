import { useEffect, useRef } from "react";
import { TABS } from "../constants";
import { ChevronLeft, ChevronRight } from "./icons";

interface Props {
  activeTab: string;
  onTabChange: (id: string) => void;
}

const arrowClass =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white";

export function TabBar({ activeTab, onTabChange }: Props) {
  const idx = TABS.findIndex((t) => t.id === activeTab);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    tabRefs.current[activeTab]?.scrollIntoView({
      block: "nearest",
      inline: "center",
    });
  }, [activeTab]);

  return (
    <div className="flex items-center gap-1">
      <button
        className={arrowClass}
        onClick={() => onTabChange(TABS[idx - 1].id)}
        disabled={idx <= 0}
        aria-label="Tháng trước"
      >
        <ChevronLeft />
      </button>

      <div className="flex flex-1 gap-1 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden">
        {TABS.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs uppercase ${
                active
                  ? "bg-slate-800 font-bold text-white"
                  : "text-slate-800 hover:bg-slate-100"
              }`}
              onClick={() => onTabChange(tab.id)}
              aria-current={active ? "true" : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <button
        className={arrowClass}
        onClick={() => onTabChange(TABS[idx + 1].id)}
        disabled={idx === -1 || idx >= TABS.length - 1}
        aria-label="Tháng sau"
      >
        <ChevronRight />
      </button>
    </div>
  );
}
