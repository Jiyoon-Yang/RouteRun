"use client"

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/commons/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/commons/components/ui/chart"
import { Skeleton } from "@/commons/components/ui/skeleton"
import { formatNumber } from "@/commons/utils/format"

import { useActiveUsers } from "./hooks/use-active-users"

const chartConfig = {
  dau: { label: "DAU", color: "var(--chart-1)" },
} satisfies ChartConfig

export function ActiveUsersCard() {
  const { days, isLoading } = useActiveUsers()
  const latest = days?.at(-1)

  return (
    <Card>
      <CardHeader>
        <CardTitle>활성 사용자</CardTitle>
        <CardDescription>
          최근 30일 · 어제까지 · 방문 브라우저 기준 (GA4)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-80 w-full" />
        ) : !days ? (
          <p className="text-sm text-muted-foreground">
            활성 사용자를 불러오지 못했습니다. 환경 변수와 권한 설정은 admin
            README의 &ldquo;검색 유입 카드&rdquo;를 참고하세요.
          </p>
        ) : latest ? (
          <>
            <dl className="grid grid-cols-3 gap-4">
              {[
                { label: "DAU (어제)", value: formatNumber(latest.dau) },
                { label: "MAU (28일)", value: formatNumber(latest.mau) },
                {
                  label: "DAU/MAU",
                  value: latest.mau
                    ? `${Math.round((latest.dau / latest.mau) * 100)}%`
                    : "-",
                },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="text-sm text-muted-foreground">
                    {item.label}
                  </dt>
                  <dd className="text-2xl font-semibold tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-56 w-full"
            >
              <AreaChart data={days} margin={{ left: 0, right: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={24}
                  tickFormatter={(value: string) =>
                    value.slice(5).replace("-", ".")
                  }
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={28}
                  allowDecimals={false}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Area
                  dataKey="dau"
                  type="monotone"
                  fill="var(--color-dau)"
                  fillOpacity={0.25}
                  stroke="var(--color-dau)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </>
        ) : (
          <p className="py-6 text-sm text-muted-foreground">
            아직 집계된 방문이 없습니다.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
