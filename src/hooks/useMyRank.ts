import { useState, useEffect } from 'react'
import type { LeaderboardUser } from '../types'
import { fetchMyRank, isLiveMonth } from '../mockApi'

const REFRESH_INTERVAL = 10000

export function useMyRank(monthId: string) {
  const [myUser, setMyUser] = useState<LeaderboardUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    let latestRequest = 0
    let hasData = false

    setMyUser(null)
    setError(null)
    setLoading(true)

    const load = () => {
      const requestId = ++latestRequest

      fetchMyRank(monthId)
        .then(user => {
          if (cancelled || requestId !== latestRequest) return
          hasData = true
          setMyUser(user)
          setError(null)
          setLoading(false)
        })
        .catch(err => {
          if (cancelled || requestId !== latestRequest) return

          if (!hasData) {
            setError(err instanceof Error ? err.message : 'Có lỗi xảy ra')
          }
          setLoading(false)
        })
    }

    load()

    const timer = isLiveMonth(monthId) ? setInterval(load, REFRESH_INTERVAL) : null

    return () => {
      cancelled = true
      if (timer) clearInterval(timer)
    }
  }, [monthId, retryCount])

  const retry = () => setRetryCount(c => c + 1)

  return { myUser, loading, error, retry }
}
