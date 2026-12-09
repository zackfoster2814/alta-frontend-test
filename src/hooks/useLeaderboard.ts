import { useState, useEffect, useRef, useCallback } from 'react'
import type { LeaderboardUser, SnapshotMeta } from '../types'
import {
  createSnapshot,
  fetchSnapshotPage,
  checkForUpdates,
  isLiveMonth,
} from '../mockApi'

const POLL_INTERVAL = 15000

type FailedAction = { type: 'snapshot' | 'page'; page: number } | null

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Có lỗi xảy ra'
}

export function useLeaderboard(monthId: string) {
  const [snapshot, setSnapshot] = useState<SnapshotMeta | null>(null)
  const [users, setUsers] = useState<LeaderboardUser[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [pageLoading, setPageLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [failedAction, setFailedAction] = useState<FailedAction>(null)
  const [hasNewData, setHasNewData] = useState(false)

  const requestIdRef = useRef(0)
  const snapshotRef = useRef<SnapshotMeta | null>(null)

  const loadSnapshot = useCallback(
    async (targetPage: number, clearOld: boolean) => {
      const requestId = ++requestIdRef.current

      if (clearOld) {
        snapshotRef.current = null
        setSnapshot(null)
        setUsers([])
        setCurrentPage(1)
        setHasNewData(false)
      }
      setLoading(true)
      setPageLoading(false)
      setError(null)
      setFailedAction(null)

      try {
        const meta = await createSnapshot(monthId)
        if (requestId !== requestIdRef.current) return

        const page = Math.min(Math.max(1, targetPage), meta.totalPages)
        const result = await fetchSnapshotPage(meta.snapshotId, page)
        if (requestId !== requestIdRef.current) return

        snapshotRef.current = meta
        setSnapshot(meta)
        setUsers(result.users)
        setCurrentPage(result.page)
        setHasNewData(false)
        setLoading(false)
      } catch (err) {
        if (requestId !== requestIdRef.current) return
        setError(getErrorMessage(err))
        setFailedAction({ type: 'snapshot', page: targetPage })
        setLoading(false)
      }
    },
    [monthId],
  )

  const loadPage = useCallback(
    async (snap: SnapshotMeta, page: number) => {
      const requestId = ++requestIdRef.current
      setPageLoading(true)
      setError(null)
      setFailedAction(null)

      try {
        const result = await fetchSnapshotPage(snap.snapshotId, page)
        if (requestId !== requestIdRef.current) return

        setUsers(result.users)
        setCurrentPage(result.page)
        setPageLoading(false)
      } catch (err) {
        if (requestId !== requestIdRef.current) return
        setPageLoading(false)
        setError(getErrorMessage(err))
        setFailedAction({ type: 'page', page })
      }
    },
    [],
  )

  useEffect(() => {
    loadSnapshot(1, true)

    return () => {
      requestIdRef.current++
    }
  }, [loadSnapshot])

  const snapshotId = snapshot?.snapshotId
  const snapshotMonth = snapshot?.monthId
  useEffect(() => {
    if (!snapshotId || !snapshotMonth || hasNewData || !isLiveMonth(snapshotMonth)) return

    const timer = setInterval(() => {
      checkForUpdates(snapshotId)
        .then(changed => {
          if (changed && snapshotRef.current?.snapshotId === snapshotId) {
            setHasNewData(true)
          }
        })
        .catch(() => {})
    }, POLL_INTERVAL)

    return () => clearInterval(timer)
  }, [snapshotId, snapshotMonth, hasNewData])

  const changePage = (page: number) => {
    const snap = snapshotRef.current
    if (!snap || loading) return

    const target = Math.min(Math.max(1, page), snap.totalPages)
    if (target === currentPage && !error) return

    loadPage(snap, target)
  }

  const refresh = () => {
    loadSnapshot(currentPage, false)
  }

  const retry = () => {
    const snap = snapshotRef.current
    if (failedAction?.type === 'page' && snap) {
      loadPage(snap, failedAction.page)
    } else {
      loadSnapshot(failedAction?.page ?? currentPage, false)
    }
  }

  return {
    users,
    total: snapshot?.total ?? 0,
    totalPages: snapshot?.totalPages ?? 0,
    currentPage,
    loading,
    pageLoading,
    error,
    hasNewData,
    snapshotTime: snapshot?.createdAt ?? null,
    changePage,
    refresh,
    retry,
  }
}
