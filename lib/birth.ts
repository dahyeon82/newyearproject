import type { BirthDate } from "./saju"

export type BirthErrorCode = "length" | "invalid" | "tooOld" | "future"
export type BirthCheck = { ok: true; birth: BirthDate } | { ok: false; error: BirthErrorCode }

/** 휴대폰 시간대와 상관없는 한국의 오늘 날짜 */
export function koreanToday(now: Date = new Date()): BirthDate {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  return { year: kst.getUTCFullYear(), month: kst.getUTCMonth() + 1, day: kst.getUTCDate() }
}

const toNumber = ({ year, month, day }: BirthDate) => year * 10000 + month * 100 + day

function daysInMonth(year: number, month: number): number {
  if (month === 2) return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

/** 오류가 여러 개면 PRD 표에서 위쪽 것 하나만 돌려준다. */
export function checkBirth(value: string, today: BirthDate = koreanToday()): BirthCheck {
  if (!/^\d{8}$/.test(value)) return { ok: false, error: "length" }
  const birth = {
    year: Number(value.slice(0, 4)),
    month: Number(value.slice(4, 6)),
    day: Number(value.slice(6, 8)),
  }
  const { year, month, day } = birth
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return { ok: false, error: "invalid" }
  }
  if (year < 1900) return { ok: false, error: "tooOld" }
  if (toNumber(birth) > toNumber(today)) return { ok: false, error: "future" }
  return { ok: true, birth }
}

/** 만 18세 미만인지 확인한다. 18번째 생일부터 false다. */
export function isMinor(birth: BirthDate, today: BirthDate = koreanToday()): boolean {
  return toNumber(today) - toNumber(birth) < 180000
}
