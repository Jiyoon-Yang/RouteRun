import { describe, expect, it } from "vitest"

import { formatPeriod } from "./period"

describe("formatPeriod", () => {
  it("하루는 그 날짜만", () => {
    expect(formatPeriod("20261130", 1)).toBe("11/30")
  })

  it("28일은 끝 날짜를 포함해 27일 전부터", () => {
    expect(formatPeriod("20261130", 28)).toBe("11/3 ~ 11/30")
  })

  it("해와 윤년 2월을 넘긴다", () => {
    expect(formatPeriod("20270115", 28)).toBe("12/19 ~ 1/15")
    expect(formatPeriod("20280310", 28)).toBe("2/12 ~ 3/10")
  })
})
