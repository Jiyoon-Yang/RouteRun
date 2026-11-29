import { useEffect, useEffectEvent, useState } from "react"

// 글자마다 서버를 부르지 않게 입력이 멈춘 뒤 trim한 검색어로 바꾼다. 검색어가 바뀔 때만 onChange(첫 페이지로 등)를 부른다
export function useDebouncedQuery(onChange: () => void, delay = 300) {
  const [input, setInput] = useState("")
  const [query, setQuery] = useState("")
  const applyQuery = useEffectEvent((next: string) => {
    setQuery(next)
    onChange()
  })

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = input.trim()
      if (next !== query) applyQuery(next)
    }, delay)
    return () => clearTimeout(timer)
  }, [input, query, delay])

  return { input, setInput, query }
}
