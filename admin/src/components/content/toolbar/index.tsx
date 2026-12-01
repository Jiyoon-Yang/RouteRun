"use client"

import { EyeIcon, EyeOffIcon } from "lucide-react"

import { SearchInput } from "@/commons/components/search-input"
import { Button } from "@/commons/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/commons/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/commons/components/ui/tabs"
import { REGION_GROUPS } from "@/commons/constants/content"
import type { ContentFilters, ContentKind } from "@/commons/types/admin"

const VISIBILITY = [
  { label: "공개·숨김 전체", value: "all" },
  { label: "공개만", value: "visible" },
  { label: "숨김만", value: "hidden" },
]

const REGIONS = [
  { label: "모든 지역", value: "all" },
  ...REGION_GROUPS.map(({ label }) => ({ label, value: label })),
]

/** 종류 탭·제목 검색·지역·공개 필터와, 선택한 글이 있을 때만 보이는 일괄 숨김·해제 버튼. */
export function ContentToolbar({
  kind,
  label,
  search,
  region,
  visibility,
  selectedCount,
  onKindChange,
  onSearchChange,
  onRegionChange,
  onVisibilityChange,
  onUnhideSelected,
  onHideSelected,
}: {
  kind: ContentKind
  label: string
  search: string
  region: string
  visibility: ContentFilters["visibility"]
  selectedCount: number
  onKindChange: (kind: ContentKind) => void
  onSearchChange: (value: string) => void
  onRegionChange: (region: string) => void
  onVisibilityChange: (visibility: ContentFilters["visibility"]) => void
  onUnhideSelected: () => void
  onHideSelected: () => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tabs
        value={kind}
        onValueChange={(value) => onKindChange(value as ContentKind)}
      >
        <TabsList>
          <TabsTrigger value="course">코스</TabsTrigger>
          <TabsTrigger value="track">트랙</TabsTrigger>
        </TabsList>
      </Tabs>
      <SearchInput
        className="w-64"
        placeholder={`${label} 제목 검색`}
        value={search}
        maxLength={100}
        onChange={(event) => onSearchChange(event.target.value)}
      />
      <Select
        items={REGIONS}
        value={region}
        onValueChange={(value) => onRegionChange(value as string)}
      >
        <SelectTrigger className="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {REGIONS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select
        items={VISIBILITY}
        value={visibility}
        onValueChange={(value) =>
          onVisibilityChange(value as ContentFilters["visibility"])
        }
      >
        <SelectTrigger className="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {VISIBILITY.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {selectedCount > 0 && (
        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {selectedCount}개 선택
          </span>
          <Button variant="outline" size="sm" onClick={onUnhideSelected}>
            <EyeIcon data-icon="inline-start" />
            숨김 해제
          </Button>
          <Button variant="destructive" size="sm" onClick={onHideSelected}>
            <EyeOffIcon data-icon="inline-start" />
            숨김
          </Button>
        </div>
      )}
    </div>
  )
}
