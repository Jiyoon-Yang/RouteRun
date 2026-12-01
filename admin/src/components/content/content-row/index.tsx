"use client"

import { EyeIcon, EyeOffIcon, MoreHorizontalIcon } from "lucide-react"
import Image from "next/image"

import { Badge } from "@/commons/components/ui/badge"
import { Button } from "@/commons/components/ui/button"
import { Checkbox } from "@/commons/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/commons/components/ui/dropdown-menu"
import { TableCell, TableRow } from "@/commons/components/ui/table"
import type { Content } from "@/commons/types/admin"
import { formatDate, formatDistance } from "@/commons/utils/format"
import { extractImagePath } from "@/commons/utils/storage"

export function ContentRow({
  content,
  checked,
  onCheckedChange,
  onOpen,
  onHide,
  onUnhide,
}: {
  content: Content
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  onOpen: () => void
  onHide: () => void
  onUnhide: () => void
}) {
  // 다른 호스트 URL은 next/image가 거부하고, 불러오면 관리자 IP도 남아서 로고로 대신한다.
  const thumbnail = content.imageUrls.find((url) => extractImagePath(url))

  return (
    <TableRow
      data-state={checked ? "selected" : undefined}
      className="cursor-pointer"
      onClick={onOpen}
    >
      {/* 체크·메뉴 칸을 누를 때는 패널을 열지 않는다. */}
      <TableCell onClick={(event) => event.stopPropagation()}>
        <Checkbox
          aria-label={`${content.title} 선택`}
          checked={checked}
          onCheckedChange={onCheckedChange}
        />
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-3">
          <div className="relative size-10 shrink-0 overflow-hidden rounded-md">
            {thumbnail ? (
              <Image
                src={thumbnail}
                alt=""
                fill
                sizes="40px"
                className="object-cover"
              />
            ) : (
              // 사진 없는 글이 대부분이라 사용자 앱 카드처럼 로고로 채운다.
              <div className="flex size-full items-center justify-center bg-muted">
                <Image
                  src="/logo.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="dark:hidden"
                />
                {/* 로고 본체가 거의 검정이라 다크 모드 배경에 묻혀서 흰색 판을 쓴다. */}
                <Image
                  src="/logo-dark.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="hidden dark:block"
                />
              </div>
            )}
          </div>
          <div className="flex max-w-72 flex-col">
            {/* 행 클릭과 같은 동작. 키보드로도 패널을 열 수 있게 버튼으로 둔다. */}
            <button
              type="button"
              className="truncate text-left font-medium hover:underline"
              onClick={(event) => {
                event.stopPropagation()
                onOpen()
              }}
            >
              {content.title}
            </button>
            <span className="truncate text-xs text-muted-foreground">
              {content.description || "설명 없음"}
            </span>
          </div>
        </div>
      </TableCell>
      <TableCell>
        {content.author.nickname}
        {content.author.isAnonymous && (
          <span className="text-muted-foreground"> · 게스트</span>
        )}
      </TableCell>
      <TableCell>{content.region ?? "—"}</TableCell>
      <TableCell className="text-right tabular-nums">
        {formatDistance(content.distanceMeters)}
      </TableCell>
      <TableCell className="text-right tabular-nums">{content.likes}</TableCell>
      <TableCell className="text-right text-muted-foreground tabular-nums">
        {formatDate(content.createdAt)}
      </TableCell>
      <TableCell>
        {content.isHidden ? (
          <Badge variant="destructive">숨김</Badge>
        ) : (
          <Badge variant="outline">공개</Badge>
        )}
      </TableCell>
      <TableCell onClick={(event) => event.stopPropagation()}>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon-sm" aria-label="작업" />}
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {content.isHidden ? (
              <DropdownMenuItem onClick={onUnhide}>
                <EyeIcon />
                숨김 해제
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem variant="destructive" onClick={onHide}>
                <EyeOffIcon />
                숨김
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}
