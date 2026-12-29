import assert from "node:assert/strict"
import { test } from "node:test"
import { birthError } from "../lib/content.ts"

test("없는 날짜 문구에 입력한 월일을 넣는다", () => {
  assert.equal(birthError("invalid", "19950230").message, "2월 30일은 달력에 없는 날이양. 날짜를 다시 확인해줘양.")
})
