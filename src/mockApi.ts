import type { LeaderboardUser, SnapshotMeta, SnapshotPage } from './types'
import { CURRENT_MONTH, PAGE_SIZE } from './constants'

const ME_ID = 0
const ME_NAME = 'Daniel Carter'

const FIRST_NAMES = [
  'Olivia', 'Liam', 'Emma', 'Noah', 'Charlotte', 'Oliver', 'Amelia', 'Elijah', 'Ava', 'James',
  'Sophia', 'William', 'Isabella', 'Benjamin', 'Mia', 'Lucas', 'Evelyn', 'Henry', 'Harper', 'Theodore',
  'Luna', 'Jack', 'Camila', 'Levi', 'Gianna', 'Alexander', 'Elizabeth', 'Jackson', 'Eleanor', 'Mateo',
  'Ella', 'Michael', 'Abigail', 'Owen', 'Sofia', 'Sebastian', 'Avery', 'Ethan', 'Scarlett', 'Logan',
  'Emily', 'Wyatt', 'Aria', 'Samuel', 'Penelope', 'Asher', 'Chloe', 'Leo', 'Layla', 'Grayson',
]

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Roberts', 'Phillips',
]

const MONTH_SIZES = [100, 23, 7, 1250]
const EMPTY_MONTH = '2027-01'
const TIE_INDEXES = [2, 10, 20, 36, 37, 100]
const MAX_SCORE = 3000

type RawUser = Omit<LeaderboardUser, 'rank'>

const delay = (ms: number) => new Promise<void>(res => setTimeout(res, ms))

async function fakeRequest(minMs: number, maxMs: number, errorMessage: string) {
  await delay(minMs + Math.random() * (maxMs - minMs))
  if (Math.random() < 0.05) {
    throw new Error(errorMessage)
  }
}

export function isLiveMonth(monthId: string) {
  return monthId === CURRENT_MONTH
}

function makeName(index: number) {
  const first = FIRST_NAMES[index % FIRST_NAMES.length]
  const group = Math.floor(index / FIRST_NAMES.length)
  const last = LAST_NAMES[(group + (index % FIRST_NAMES.length) * 7) % LAST_NAMES.length]
  return `${first} ${last}`
}

function createMonth(monthId: string): RawUser[] {
  const month = Number(monthId.slice(5))
  const count = monthId === EMPTY_MONTH ? 0 : MONTH_SIZES[month % MONTH_SIZES.length]
  const myIndex = count > 0 ? (month * 7) % Math.min(count, 50) : -1
  const users: RawUser[] = []
  let prevScore = 0

  for (let i = 0; i < count; i++) {
    const score = TIE_INDEXES.includes(i) ? prevScore : Math.round((MAX_SCORE * (count - i)) / count)
    prevScore = score
    users.push({
      id: i === myIndex ? ME_ID : i + 1,
      name: i === myIndex ? ME_NAME : makeName(i),
      avatar: '',
      score,
      isMe: i === myIndex,
    })
  }

  return users
}

const months = new Map<string, RawUser[]>()

function getMonth(monthId: string) {
  if (!months.has(monthId)) {
    months.set(monthId, createMonth(monthId))
  }
  return months.get(monthId)!
}

function rankUsers(users: RawUser[]): LeaderboardUser[] {
  const sorted = [...users].sort((a, b) => b.score - a.score || a.id - b.id)
  let rank = 1

  return sorted.map((user, i) => {
    if (i > 0 && user.score < sorted[i - 1].score) {
      rank = i + 1
    }
    return { ...user, rank }
  })
}

let liveVersion = 0

setInterval(() => {
  const users = getMonth(CURRENT_MONTH)
  for (let k = 0; k < 5; k++) {
    const user = users[Math.floor(Math.random() * users.length)]
    user.score = Math.min(MAX_SCORE, user.score + 20 + Math.floor(Math.random() * 130))
  }
  liveVersion++
}, 60_000)

const snapshots = new Map<string, { meta: SnapshotMeta; users: LeaderboardUser[] }>()
let snapshotCount = 0

export async function createSnapshot(monthId: string): Promise<SnapshotMeta> {
  await fakeRequest(500, 1000, 'Không thể tải bảng xếp hạng. Vui lòng thử lại.')

  const users = rankUsers(getMonth(monthId))
  snapshotCount++
  const meta: SnapshotMeta = {
    snapshotId: `${monthId}-${snapshotCount}`,
    monthId,
    version: isLiveMonth(monthId) ? liveVersion : 0,
    total: users.length,
    totalPages: Math.max(1, Math.ceil(users.length / PAGE_SIZE)),
    createdAt: Date.now(),
  }

  snapshots.set(meta.snapshotId, { meta, users })
  return meta
}

export async function fetchSnapshotPage(snapshotId: string, page: number): Promise<SnapshotPage> {
  await fakeRequest(200, 500, 'Không thể tải trang này. Vui lòng thử lại.')

  const snapshot = snapshots.get(snapshotId)
  if (!snapshot) {
    throw new Error('Không tìm thấy dữ liệu. Vui lòng thử lại.')
  }

  const { meta, users } = snapshot
  const safePage = Math.min(Math.max(1, page), meta.totalPages)
  const start = (safePage - 1) * PAGE_SIZE

  return {
    snapshotId,
    page: safePage,
    users: users.slice(start, start + PAGE_SIZE),
    total: meta.total,
    totalPages: meta.totalPages,
  }
}

export async function checkForUpdates(snapshotId: string): Promise<boolean> {
  await delay(200)
  const snapshot = snapshots.get(snapshotId)
  if (!snapshot || !isLiveMonth(snapshot.meta.monthId)) return false
  return snapshot.meta.version !== liveVersion
}

export async function fetchMyRank(monthId: string): Promise<LeaderboardUser | null> {
  await fakeRequest(300, 800, 'Không thể tải hạng của bạn. Vui lòng thử lại.')
  return rankUsers(getMonth(monthId)).find(user => user.isMe) ?? null
}
