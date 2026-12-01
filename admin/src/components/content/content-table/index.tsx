"use client"

import { Checkbox } from "@/commons/components/ui/checkbox"
import { Empty, EmptyHeader, EmptyTitle } from "@/commons/components/ui/empty"
import { Skeleton } from "@/commons/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/commons/components/ui/table"
import type { Content } from "@/commons/types/admin"

import { ContentRow } from "../content-row"

import type { Dispatch, SetStateAction } from "react"

export function ContentTable({
  label,
  list,
  isLoading,
  selected,
  setSelected,
  onOpen,
  onHide,
  onUnhide,
}: {
  label: string
  list: Content[]
  isLoading: boolean
  selected: string[]
  setSelected: Dispatch<SetStateAction<string[]>>
  onOpen: (id: string) => void
  onHide: (id: string) => void
  onUnhide: (id: string) => void
}) {
  const allChecked =
    list.length > 0 && list.every((content) => selected.includes(content.id))

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                aria-label="전체 선택"
                checked={allChecked}
                onCheckedChange={(checked) =>
                  setSelected(checked ? list.map((content) => content.id) : [])
                }
              />
            </TableHead>
            <TableHead>{label}</TableHead>
            <TableHead>작성자</TableHead>
            <TableHead>지역</TableHead>
            <TableHead className="text-right">거리</TableHead>
            <TableHead className="text-right">좋아요</TableHead>
            <TableHead className="text-right">등록일</TableHead>
            <TableHead>상태</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading &&
            Array.from({ length: 6 }, (_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={9}>
                  <Skeleton className="h-10 w-full" />
                </TableCell>
              </TableRow>
            ))}
          {!isLoading && list.length === 0 && (
            <TableRow>
              <TableCell colSpan={9}>
                <Empty>
                  <EmptyHeader>
                    <EmptyTitle>해당하는 글이 없습니다</EmptyTitle>
                  </EmptyHeader>
                </Empty>
              </TableCell>
            </TableRow>
          )}
          {!isLoading &&
            list.map((content) => (
              <ContentRow
                key={content.id}
                content={content}
                checked={selected.includes(content.id)}
                onCheckedChange={(checked) =>
                  setSelected((ids) =>
                    checked
                      ? [...ids, content.id]
                      : ids.filter((id) => id !== content.id)
                  )
                }
                onOpen={() => onOpen(content.id)}
                onHide={() => onHide(content.id)}
                onUnhide={() => onUnhide(content.id)}
              />
            ))}
        </TableBody>
      </Table>
    </div>
  )
}
