import assert from "node:assert/strict"
import { test } from "node:test"
import { getPlayTime } from "../lib/play-time.ts"

test("PRD의 재생 시각 3건", () => {
  assert.equal(getPlayTime(46).text, "12월 31일 밤 11시 59분 14초")
  assert.equal(getPlayTime(110).text, "12월 31일 밤 11시 58분 10초")
  assert.deepEqual(getPlayTime(73), {
    clock: "11:58:47",
    spoken: "밤 11시 58분 47초",
    text: "12월 31일 밤 11시 58분 47초",
    lyricAt: "1분 13초",
  })
})

test("전광판은 한 자리 숫자 앞에 0을 붙인다", () => {
  assert.equal(getPlayTime(3355).clock, "11:04:05")
})

test("잘못된 가사 시작 시간은 거절한다", () => {
  for (const sec of [0, -1, 1.5, 3601, NaN]) assert.throws(() => getPlayTime(sec), RangeError)
})
