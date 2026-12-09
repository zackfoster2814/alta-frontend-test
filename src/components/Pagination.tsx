import { ChevronLeft, ChevronRight } from "./icons";

interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

function getPageItems(current: number, total: number): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const items: (number | "...")[] = [1];
  let start = Math.max(2, current - 1);
  let end = Math.min(total - 1, current + 1);

  if (current <= 3) end = 4;
  if (current >= total - 2) start = total - 3;

  if (start > 2) items.push("...");
  for (let p = start; p <= end; p++) items.push(p);
  if (end < total - 1) items.push("...");

  items.push(total);
  return items;
}

const btnBase =
  "flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-sm disabled:cursor-not-allowed disabled:opacity-40";
const btnIdle = "text-white hover:text-indigo-300";

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  disabled = false,
}: Props) {
  if (totalPages <= 1) return null;

  const items = getPageItems(currentPage, totalPages);

  return (
    <nav aria-label="Phân trang">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          className={`${btnBase} ${btnIdle}`}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={disabled || currentPage <= 1}
          aria-label="Trang trước"
        >
          <ChevronLeft />
        </button>

        {items.map((item, i) =>
          item === "..." ? (
            <span key={`dots-${i}`} className="px-1 text-sm text-white">
              …
            </span>
          ) : (
            <button
              key={item}
              className={`${btnBase} ${item === currentPage ? "bg-white font-bold text-slate-800" : btnIdle}`}
              onClick={() => onPageChange(item)}
              disabled={disabled}
              aria-current={item === currentPage ? "page" : undefined}
            >
              {item}
            </button>
          ),
        )}

        <button
          className={`${btnBase} ${btnIdle}`}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={disabled || currentPage >= totalPages}
          aria-label="Trang sau"
        >
          <ChevronRight />
        </button>
      </div>
      <p className="mt-1 text-center text-xs text-slate-400">
        Trang {currentPage}/{totalPages}
      </p>
    </nav>
  );
}
