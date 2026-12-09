import type { ReactNode } from 'react'
import type { LeaderboardUser } from '../types'
import { PAGE_SIZE } from '../constants'
import { LeaderboardCard, LeaderboardCardSkeleton } from './LeaderboardCard'

const COLUMN_SIZE = PAGE_SIZE / 2

function TwoColumns({ items }: { items: ReactNode[] }) {
  const left = items.slice(0, COLUMN_SIZE)
  const right = items.slice(COLUMN_SIZE)

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div className="flex flex-col gap-2">{left}</div>
      {right.length > 0 && <div className="flex flex-col gap-2">{right}</div>}
    </div>
  )
}

export function LeaderboardGrid({ users }: { users: LeaderboardUser[] }) {
  return <TwoColumns items={users.map(user => <LeaderboardCard key={user.id} user={user} />)} />
}

export function LeaderboardGridSkeleton() {
  return (
    <TwoColumns
      items={Array.from({ length: PAGE_SIZE }, (_, i) => (
        <LeaderboardCardSkeleton key={i} />
      ))}
    />
  )
}
