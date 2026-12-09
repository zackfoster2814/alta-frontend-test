import type { LeaderboardUser } from '../types'
import defaultAvatar from '../assets/avatar-default.svg'
import { Crown } from './icons'

interface Props {
  user: LeaderboardUser
}

const TOP_STYLES: Record<number, { card: string; crown: string }> = {
  1: { card: 'bg-amber-100', crown: 'text-amber-400' },
  2: { card: 'bg-slate-200', crown: 'text-slate-500' },
  3: { card: 'bg-orange-100', crown: 'text-orange-400' },
}

export function LeaderboardCard({ user }: Props) {
  const top = TOP_STYLES[user.rank]
  const cardBg = top ? top.card : user.isMe ? 'bg-indigo-100' : 'bg-white'

  return (
    <div className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-800 ${cardBg}`}>
      <span className="flex w-10 shrink-0 items-center font-bold">
        {top ? <Crown rank={user.rank} className={`h-7 w-7 ${top.crown}`} /> : `#${user.rank}`}
      </span>

      <img
        className="h-7 w-7 shrink-0 rounded-full"
        src={user.avatar || defaultAvatar}
        alt={user.name}
        onError={(e) => {
          const img = e.currentTarget
          img.onerror = null
          img.src = defaultAvatar
        }}
      />

      <span className="min-w-0 flex-1 truncate">{user.name}</span>
      <span className="shrink-0 font-bold">{user.score.toLocaleString('vi-VN')}</span>
    </div>
  )
}

export function LeaderboardCardSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white px-3 py-2">
      <div className="h-4 w-10 rounded bg-slate-100" />
      <div className="h-7 w-7 rounded-full bg-slate-100" />
      <div className="h-4 flex-1 rounded bg-slate-100" />
      <div className="h-4 w-10 rounded bg-slate-100" />
    </div>
  )
}
