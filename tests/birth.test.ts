import assert from "node:assert/strict"
import { test } from "node:test"
import { checkBirth, isMinor, koreanToday } from "../lib/birth.ts"

const today = { year: 2026, month: 12, day: 30 }
const errorOf = (value: string) => {
  const result = checkBirth(value, today)
  return result.ok ? null : result.error
}

test("오늘은 한국 날짜로 정한다", () => {
  assert.deepEqual(koreanToday(new Date("2026-12-29T14:59:59Z")), { year: 2026, month: 12, day: 29 })
  assert.deepEqual(koreanToday(new Date("2026-12-29T15:00:00Z")), today)
})

test("날짜 오류를 구분한다", () => {
  assert.equal(errorOf(""), "length")
  assert.equal(errorOf("1995031"), "length")
  assert.equal(errorOf("19950230"), "invalid")
  assert.equal(errorOf("19951301"), "invalid")
  assert.equal(errorOf("19000229"), "invalid")
  assert.equal(errorOf("18991231"), "tooOld")
  assert.equal(errorOf("20261231"), "future")
})

test("오류가 겹치면 없는 날짜를 먼저 알린다", () => {
  assert.equal(errorOf("18990230"), "invalid")
  assert.equal(errorOf("20270230"), "invalid")
})

test("허용 범위의 양 끝과 윤일을 받는다", () => {
  for (const value of ["19000101", "20000229", "20261230"]) assert.equal(errorOf(value), null)
})

test("18번째 생일부터 미성년이 아니다", () => {
  assert.equal(isMinor({ year: 2008, month: 12, day: 31 }, today), true)
  assert.equal(isMinor({ year: 2008, month: 12, day: 30 }, today), false)
  assert.equal(isMinor({ year: 1995, month: 3, day: 15 }, today), false)
})
