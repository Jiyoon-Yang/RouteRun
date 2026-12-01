"use client"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/commons/components/ui/card"
import { Skeleton } from "@/commons/components/ui/skeleton"
import { formatNumber } from "@/commons/utils/format"

import { useActiveUsers } from "./hooks/use-active-users"
import { formatPeriod } from "./utils/period"

const ITEMS: {
  key: "dau" | "mau"
  label: string
  note: string
  days: number
}[] = [
  { key: "dau", label: "DAU", note: "어제 방문", days: 1 },
  { key: "mau", label: "MAU", note: "최근 28일 방문", days: 28 },
]

/** GA4 활성 사용자. 로그인 계정이 아니라 방문 브라우저 기준. */
export function ActiveUsersCards() {
  const { activeUsers, isLoading } = useActiveUsers()

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {ITEMS.map((item) => (
        <Card key={item.key}>
          <CardHeader>
            <CardDescription>{item.label}</CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {isLoading ? (
                <Skeleton className="h-9 w-24" />
              ) : activeUsers ? (
                formatNumber(activeUsers[item.key])
              ) : (
                "-"
              )}
            </CardTitle>
            <CardDescription>
              {!isLoading && !activeUsers
                ? "GA4에서 불러오지 못했습니다"
                : `${item.note}${activeUsers?.date ? ` (${formatPeriod(activeUsers.date, item.days)})` : ""} · 브라우저 기준 (GA4)`}
            </CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  )
}
