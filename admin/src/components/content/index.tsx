"use client"

import { useState } from "react"

import { PageNav } from "@/commons/components/page-nav"
import { ReasonDialog } from "@/commons/components/reason-dialog"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/commons/components/ui/empty"
import { CONTENT_PAGE_SIZE } from "@/commons/constants/content"
import { useDebouncedQuery } from "@/commons/hooks/use-debounced-query"
import type { ContentFilters, ContentKind } from "@/commons/types/admin"

import { ContentTable } from "./content-table"
import { ContentDetailSheet } from "./detail-sheet"
import { useContents } from "./hooks/use-contents"
import { ContentToolbar } from "./toolbar"

export function ContentPage() {
  const [kind, setKind] = useState<ContentKind>("course")
  const [region, setRegion] = useState("all")
  const [visibility, setVisibility] =
    useState<ContentFilters["visibility"]>("all")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string[]>([])
  const [hideTargets, setHideTargets] = useState<string[]>([])
  const [detailId, setDetailId] = useState<string | null>(null)

  // 조건을 바꾸면 첫 페이지로 가고 선택을 비운다. 화면에 안 보이는 글까지 일괄 처리되지 않게.
  const resetView = () => {
    setPage(1)
    setSelected([])
  }
  const { input, setInput, query } = useDebouncedQuery(resetView)
  const { contents, total, isLoading, setHidden } = useContents({
    kind,
    region,
    visibility,
    query,
    page,
  })

  const list = contents ?? []
  const pageCount = Math.ceil(total / CONTENT_PAGE_SIZE)
  // 마지막 페이지 글을 모두 숨기거나 해제해 페이지가 사라지면, 남은 마지막 페이지로 옮긴다.
  const lastPage = Math.max(1, pageCount)
  if (contents && !isLoading && page > lastPage) setPage(lastPage)
  const label = kind === "course" ? "코스" : "트랙"
  // 목록에서 찾아 숨김·해제 뒤 다시 받은 상태가 바로 보이게 한다. 필터에서 빠지면 패널이 닫힌다.
  const detail = list.find((content) => content.id === detailId) ?? null
  // 빠진 글의 id를 남겨 두면, 조건을 바꿔 그 글이 다시 보일 때 패널이 저절로 열린다.
  if (detailId && contents && !isLoading && !detail) setDetailId(null)

  // 처리한 글만 선택에서 뺀다. 한 행만 해제해도 다른 체크가 풀리지 않게.
  const deselect = (ids: string[]) =>
    setSelected((current) => current.filter((id) => !ids.includes(id)))

  async function unhide(ids: string[]) {
    if (await setHidden(kind, ids, false)) deselect(ids)
  }

  if (!isLoading && !contents) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>코스·트랙을 불러오지 못했습니다</EmptyTitle>
          <EmptyDescription>
            서버 로그와 SUPABASE_SERVICE_ROLE_KEY 설정을 확인하세요.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <>
      <ContentToolbar
        kind={kind}
        label={label}
        search={input}
        region={region}
        visibility={visibility}
        selectedCount={selected.length}
        onKindChange={(value) => {
          setKind(value)
          resetView()
        }}
        onSearchChange={setInput}
        onRegionChange={(value) => {
          setRegion(value)
          resetView()
        }}
        onVisibilityChange={(value) => {
          setVisibility(value)
          resetView()
        }}
        onUnhideSelected={() => unhide(selected)}
        onHideSelected={() => setHideTargets(selected)}
      />

      {contents && (
        <p className="text-sm text-muted-foreground">총 {total}개</p>
      )}
      <ContentTable
        label={label}
        list={list}
        isLoading={isLoading}
        selected={selected}
        setSelected={setSelected}
        onOpen={setDetailId}
        onHide={(id) => setHideTargets([id])}
        onUnhide={(id) => unhide([id])}
      />
      <PageNav
        page={page}
        pageCount={pageCount}
        onPageChange={(target) => {
          setPage(target)
          setSelected([])
        }}
      />

      <ContentDetailSheet
        // 패널 위에 확인창을 겹치면 포커스 잠금이 부딪혀서, 확인창이 떠 있는 동안만 패널을 내렸다가 닫히면 다시 연다.
        content={hideTargets.length > 0 ? null : detail}
        onClose={() => setDetailId(null)}
        onHide={(id) => setHideTargets([id])}
        onUnhide={(id) => unhide([id])}
      />

      <ReasonDialog
        open={hideTargets.length > 0}
        title={`${
          hideTargets.length === 1
            ? `'${list.find((content) => content.id === hideTargets[0])?.title}'`
            : `${label} ${hideTargets.length}개`
        } 숨김`}
        description="다른 사용자에게는 홈·상세·좋아요 목록에서 사라지고, 작성자에게는 마이페이지·상세에 '숨김됨'으로 보입니다. 데이터는 남아 있어 언제든 되돌릴 수 있어요."
        confirmLabel="숨김"
        placeholder="예: 홍보 링크 포함"
        onOpenChange={(open) => !open && setHideTargets([])}
        onConfirm={async (reason) => {
          const ids = hideTargets
          const ok = await setHidden(kind, ids, true, reason)
          // 실패하면 다이얼로그와 입력한 사유를 그대로 두고 다시 시도하게 한다.
          if (ok) {
            deselect(ids)
            setHideTargets([])
            // 다시 받기 전 상태로 패널이 잠깐 열렸다 닫히지 않게, 숨기면 패널은 닫는다. 취소하면 패널로 돌아간다.
            setDetailId(null)
          }
          return ok
        }}
      />
    </>
  )
}
