import type { LeaderboardUser } from '../types'
import { LeaderboardCard, LeaderboardCardSkeleton } from './LeaderboardCard'
import { StatusBox } from './StatusBox'

interface Props {
  myUser: LeaderboardUser | null
  loading: boolean
  error: string | null
  onRetry: () => void
  isLive: boolean
}

export function MyRankSection({ myUser, loading, error, onRetry, isLive }: Props) {
  let content
  if (loading) {
    content = <LeaderboardCardSkeleton />
  } else if (error) {
    content = <StatusBox message={error} hint="Có thể do kết nối mạng không ổn định." onRetry={onRetry} small />
  } else if (!myUser) {
    content = <StatusBox message="Bạn chưa có thứ hạng trong tháng này" hint="Tham gia và tích luỹ điểm để có tên trên bảng." small />
  } else {
    content = <LeaderboardCard user={myUser} />
  }

  return (
    <section className="mt-5">
      <h2 className="mb-2 text-center text-sm text-white">Hạng của tôi</h2>
      <div className="mx-auto w-full sm:max-w-[calc(50%-0.25rem)]">
        {content}
        {myUser && !error && (
          <p className="mt-1 text-center text-xs text-slate-400">
            {isLive ? 'Thứ hạng của bạn tự cập nhật mỗi 10 giây' : 'Kết quả cuối cùng của tháng'}
          </p>
        )}
      </div>
    </section>
  )
}
