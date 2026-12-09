export interface LeaderboardUser {
  id: number
  rank: number
  name: string
  avatar: string
  score: number
  isMe: boolean
}

export interface Tab {
  id: string
  label: string
}

export interface SnapshotMeta {
  snapshotId: string
  monthId: string
  version: number
  total: number
  totalPages: number
  createdAt: number
}

export interface SnapshotPage {
  snapshotId: string
  page: number
  users: LeaderboardUser[]
  total: number
  totalPages: number
}
