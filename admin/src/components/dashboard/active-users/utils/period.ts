const DAY = 24 * 60 * 60 * 1000

// GA4 날짜(YYYYMMDD)는 이미 속성 시간대로 정해진 달력 날짜라, UTC로만 계산해 브라우저 시간대에 흔들리지 않게 한다.
const md = (time: number) => {
  const date = new Date(time)
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()}`
}

/** 끝 날짜를 포함한 days일 기간. 하루면 "11/30", 28일이면 "11/3 ~ 11/30". */
export function formatPeriod(yyyymmdd: string, days: number) {
  const end = Date.UTC(
    Number(yyyymmdd.slice(0, 4)),
    Number(yyyymmdd.slice(4, 6)) - 1,
    Number(yyyymmdd.slice(6, 8))
  )
  return days === 1 ? md(end) : `${md(end - (days - 1) * DAY)} ~ ${md(end)}`
}
