import assert from "node:assert/strict"
import { test } from "node:test"
import { checkMessage, formatWrittenAt } from "../lib/guestbook.ts"

const errorOf = (value: unknown) => {
  const check = checkMessage(value)
  return check.ok ? null : check.error
}

test("빈 글과 글자가 아닌 값은 받지 않는다", () => {
  for (const value of ["", " \n ", "\u200b\u200b", "\u3164", "\u0000", null, 1, {}]) assert.equal(errorOf(value), "empty")
})

test("200자까지 받고 이모지는 한 글자로 센다", () => {
  assert.equal(errorOf("양".repeat(200)), null)
  assert.equal(errorOf("🐑".repeat(200)), null)
  assert.equal(errorOf("양".repeat(201)), "tooLong")
})

test("인터넷 주소가 든 글은 받지 않는다", () => {
  for (const value of ["https://a.b", "HTTP://a", "www.a", "광고 example.com에서", "abc.co.kr"]) {
    assert.equal(errorOf(value), "link")
  }
  for (const value of ["새해 복 많이 받으세요.", "ver 2.0 good.morning", "ㅋㅋ...com"]) assert.equal(errorOf(value), null)
})

test("앞뒤 공백, 줄바꿈, 긴 빈 줄을 정리한다", () => {
  assert.deepEqual(checkMessage("  안녕\r\n\r\n\r\n\r\n양\u0000 "), { ok: true, message: "안녕\n\n양" })
})

test("HTML은 글자 그대로 둔다", () => {
  assert.deepEqual(checkMessage("<b>양</b>"), { ok: true, message: "<b>양</b>" })
})

test("작성 시각은 한국 시각이다", () => {
  assert.equal(formatWrittenAt(new Date("2026-12-31T15:00:00Z")), "1월 1일 00:00")
  assert.equal(formatWrittenAt(new Date("2026-12-31T14:58:47Z")), "12월 31일 23:58")
})
