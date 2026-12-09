import { useState } from "react";
import { TabBar } from "../components/TabBar";
import { Pagination } from "../components/Pagination";
import {
  LeaderboardGrid,
  LeaderboardGridSkeleton,
} from "../components/LeaderboardGrid";
import { StatusBox } from "../components/StatusBox";
import { MyRankSection } from "../components/MyRankSection";
import { useLeaderboard } from "../hooks/useLeaderboard";
import { useMyRank } from "../hooks/useMyRank";
import { CURRENT_MONTH, DEFAULT_TAB, PAGE_SIZE } from "../constants";

function formatTime(time: number) {
  return new Date(time).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function getMonthStatus(monthId: string) {
  if (monthId === CURRENT_MONTH)
    return "Tháng đang diễn ra, điểm số được cập nhật liên tục";
  if (monthId > CURRENT_MONTH) return "Tháng chưa bắt đầu";
  return "Tháng đã kết thúc, kết quả đã được chốt";
}

export function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState(DEFAULT_TAB);

  const {
    users,
    total,
    totalPages,
    currentPage,
    loading,
    pageLoading,
    error,
    hasNewData,
    snapshotTime,
    changePage,
    refresh,
    retry,
  } = useLeaderboard(activeTab);
  const my = useMyRank(activeTab);

  const hasUsers = users.length > 0;
  const busy = pageLoading || (loading && hasUsers);

  let board;
  if (loading && !hasUsers) {
    board = <LeaderboardGridSkeleton />;
  } else if (error) {
    board = (
      <StatusBox
        message={error}
        hint="Có thể do kết nối mạng không ổn định."
        onRetry={retry}
      />
    );
  } else if (!hasUsers) {
    board = (
      <StatusBox
        message="Chưa có người tham gia trong tháng này"
        hint="Bảng xếp hạng sẽ hiển thị khi có người đầu tiên ghi điểm."
      />
    );
  } else {
    board = (
      <div className={busy ? "pointer-events-none opacity-50" : ""}>
        <LeaderboardGrid users={users} />
      </div>
    );
  }

  const from = (currentPage - 1) * PAGE_SIZE + 1;
  const to = from + users.length - 1;

  return (
    <div className="min-h-screen bg-linear-to-b from-white to-slate-600 font-sans text-slate-800">
      <main className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="text-center text-2xl font-bold uppercase">
          Bảng xếp hạng tháng
        </h1>
        <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
        <p className="mt-1 text-center text-xs text-slate-400">
          {getMonthStatus(activeTab)}
        </p>
        <section className="mt-4 rounded-2xl bg-slate-800 p-4 sm:p-6">
          {board}
          {hasUsers && !error && (
            <div className="mt-2 flex h-4 items-center justify-between gap-3 text-xs text-slate-400">
              <span>
                Người thứ {from} đến {to} trong {total} người
              </span>
              {busy ? (
                <span>Đang tải...</span>
              ) : hasNewData ? (
                <span>
                  Đã có dữ liệu mới ·{" "}
                  <button
                    className="font-bold text-indigo-300 hover:text-white"
                    onClick={refresh}
                  >
                    Cập nhật
                  </button>
                </span>
              ) : (
                <span>
                  Dữ liệu lúc {snapshotTime ? formatTime(snapshotTime) : ""}
                </span>
              )}
            </div>
          )}

          <MyRankSection
            myUser={my.myUser}
            loading={my.loading}
            error={my.error}
            onRetry={my.retry}
            isLive={activeTab === CURRENT_MONTH}
          />

          {hasUsers && !error && (
            <div className="mt-5">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={changePage}
                disabled={busy}
              />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
