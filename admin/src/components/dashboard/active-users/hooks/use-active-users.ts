"use client"

import { useEffect, useState } from "react"

import { getActiveUsersAction } from "@/actions/search-stats.action"
import type { ActiveUsers } from "@/commons/types/admin"

/** 구글 API가 느릴 수 있어 대시보드를 먼저 그리고 활성 사용자는 따로 불러온다. */
export function useActiveUsers() {
  const [activeUsers, setActiveUsers] = useState<ActiveUsers | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    getActiveUsersAction()
      .then((result) => {
        if (!cancelled) setActiveUsers(result)
      })
      .catch((error) => {
        if (!cancelled) console.error("[useActiveUsers] 조회 실패:", error)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { activeUsers, isLoading }
}
