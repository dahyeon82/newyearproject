import assert from "node:assert/strict"
import { test } from "node:test"
import { calculateSaju, type BirthDate, type BirthTime } from "../lib/saju.ts"

const at = (hour: number, minute = 0): BirthTime => ({ hour, minute })
const on = (year: number, month: number, day: number): BirthDate => ({ year, month, day })

// PRD와 기획서의 검증 사례 7건
const cases: [BirthDate, BirthTime | null, string, number[], number][] = [
  [on(1995, 3, 15), at(16), "을해 기묘 을사 갑신", [4, 1, 1, 1, 1], 10],
  [on(1995, 3, 15), null, "을해 기묘 을사", [3, 1, 1, 0, 1], 9],
  [on(2002, 2, 8), at(14), "임오 임인 정미 정미", [1, 3, 2, 0, 2], 19],
  [on(2000, 1, 1), at(10), "기묘 병자 무오 정사", [1, 4, 2, 0, 1], 24],
  [on(2004, 2, 3), null, "계미 을축 임자", [1, 0, 2, 0, 3], 44],
  [on(2004, 2, 5), null, "갑신 병인 갑인", [4, 1, 0, 1, 0], 5],
  [on(2005, 11, 11), at(23, 30), "을유 정해 기해 병자", [1, 2, 1, 1, 3], 28],
]

for (const timeZone of ["Asia/Seoul", "America/New_York", "Pacific/Kiritimati"]) {
  test(`검증 사례 7건 (${timeZone})`, () => {
    const original = process.env.TZ
    process.env.TZ = timeZone
    try {
      assert.equal(Intl.DateTimeFormat().resolvedOptions().timeZone, timeZone)
      for (const [birth, time, pillars, elements, number] of cases) {
        const saju = calculateSaju(birth, time)
        assert.equal(saju.pillars.join(" "), pillars)
        assert.deepEqual(saju.elements, elements)
        assert.equal(saju.number, number)
      }
    } finally {
      if (original === undefined) delete process.env.TZ
      else process.env.TZ = original
    }
  })
}

test("입춘 시각 앞뒤로 해와 달이 함께 바뀐다", () => {
  // 2004년 입춘은 한국 시각 2월 4일 밤 8시 56분이다. 간단한 식의 오차 20분을 둔다.
  assert.deepEqual(calculateSaju(on(2004, 2, 4), at(20, 36)).pillars.slice(0, 2), ["계미", "을축"])
  assert.deepEqual(calculateSaju(on(2004, 2, 4), at(21, 16)).pillars.slice(0, 2), ["갑신", "병인"])
})

test("밤 11시 이후에도 날짜 글자는 그대로다", () => {
  const before = calculateSaju(on(2005, 11, 11), at(22, 59)).pillars
  const after = calculateSaju(on(2005, 11, 11), at(23)).pillars
  assert.equal(before[2], after[2])
  assert.equal(before[3], "을해")
  assert.equal(after[3], "병자")
})

test("1900~2026년 모든 날짜에서 번호와 오행 합이 범위 안이다", () => {
  const end = Date.UTC(2026, 11, 31)
  for (let ms = Date.UTC(1900, 0, 1); ms <= end; ms += 86_400_000) {
    const d = new Date(ms)
    const birth = on(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
    for (const time of [null, at(0), at(23, 59)]) {
      const { number, elements } = calculateSaju(birth, time)
      assert.ok(Number.isInteger(number) && number >= 1 && number <= 50)
      assert.equal(elements.reduce((a, b) => a + b), time ? 8 : 6)
    }
  }
})
