import assert from "node:assert/strict"
import { afterEach, mock, test } from "node:test"
import { fallbackFortunes } from "../lib/data/fallback-fortunes.ts"
import { getFallbackFortune } from "../lib/data/index.ts"
import { loadFortune } from "../lib/fortune-client.ts"
import { buildPrompt, checkFortune, parseFortuneInput, writeFortune } from "../lib/fortune.ts"
import { calculateSaju } from "../lib/saju.ts"

const text = "좋아하는 일이 자리를 잡아가요. 바라는 일을 하나 적어두세요."
const good = { future: text, love: text, money: text }
const saju = calculateSaju({ year: 1995, month: 3, day: 15 }, null)
const parse = (query: string) => parseFortuneInput(new URLSearchParams(query))
const reply = (value: unknown, status = 200) =>
  (async () =>
    Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(value) }] } }] }, { status })) as typeof fetch

afterEach(() => mock.restoreAll())

test("실제 사주에서 나온 값은 모두 받는다", () => {
  for (let i = 0; i < 40000; i += 7) {
    const d = new Date(Date.UTC(1910, 0, 1 + i))
    const birth = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
    for (const time of [null, { hour: i % 24, minute: 0 }]) {
      const { number, elements } = calculateSaju(birth, time)
      assert.deepEqual(parse(`n=${number}&e=${elements.join(".")}`), { number, elements })
    }
  }
})

test("틀린 번호, 오행 개수, 추가 항목은 거절한다", () => {
  const e = saju.elements.join(".")
  for (const q of ["", `n=0&e=${e}`, `n=51&e=${e}`, `n=abc&e=${e}`, `n=${saju.number}`, `n=${saju.number}&e=1.1.1.1.1`,
    `n=${saju.number}&e=${e}.0`, `n=${saju.number}&e=${e}&x=1`, `n=${saju.number}&n=1&e=${e}`]) {
    assert.equal(parse(q), null, q)
  }
})

test("요청 문구에 일간은 있고 사주 글자 전체는 없다", () => {
  const prompt = buildPrompt(saju.number, saju.elements)
  assert.match(prompt, /일간: /)
  for (const pillar of saju.pillars) assert.ok(!prompt.includes(pillar), pillar)
})

test("빠진 항목과 금지 표현을 거른다", () => {
  assert.deepEqual(checkFortune(good), good)
  for (const bad of [null, {}, { ...good, money: "" }, { ...good, money: `주식을 사보세요. ${text}` },
    { ...good, future: `계수의 매력이 반짝여요. ${text}` }, { ...good, future: `너만의 색이 짙어져요. ${text}` },
    { ...good, love: "좋은 사람이 찾아올 거양. 먼저 안부를 물어보면 좋겠양." }, { ...good, future: "한 문장만 길게 적어 놓은 글은 받지 않아요." }]) {
    assert.equal(checkFortune(bad), null)
  }
})

test("대비용 글도 같은 검사를 통과한다", () => {
  for (const f of fallbackFortunes.filter((f) => !f.sample)) assert.ok(checkFortune(f), `${f.id}번`)
})

test("Gemini 오류와 이상한 답은 null이 된다", async () => {
  const call = (fetcher: typeof fetch) => writeFortune(1, null, { apiKey: "test", timeoutMs: 100, fetcher })
  assert.deepEqual(await call(reply(good)), { fortune: good })
  assert.equal((await call(reply(good, 429))).fortune, null)
  assert.equal((await call(reply({ future: text }))).fortune, null)
  assert.equal((await call(async () => { throw new TypeError("offline") })).fortune, null)
})

test("AI 글이 제때 오면 그 글을, 실패하거나 늦으면 대비용 글을 준다", async () => {
  const fallback = await getFallbackFortune(saju.number)
  const fetchMock = mock.method(globalThis, "fetch", async () => Response.json({ fortune: good }))
  assert.deepEqual(await loadFortune(saju, false), good)
  assert.deepEqual(fetchMock.mock.calls[0].arguments as unknown[], [`/api/fortune?n=${saju.number}&e=${saju.elements.join(".")}`])
  mock.method(globalThis, "fetch", async () => Response.json({ fortune: null }))
  assert.deepEqual(await loadFortune(saju, false), fallback)
  mock.method(globalThis, "fetch", () => new Promise((r) => setTimeout(() => r(Response.json({ fortune: good })), 60)))
  assert.deepEqual(await loadFortune(saju, false, 10), fallback)
})

test("만 18세 미만이면 서버를 부르지 않는다", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async () => Response.json({ fortune: good }))
  assert.deepEqual(await loadFortune(saju, true), await getFallbackFortune(saju.number))
  assert.equal(fetchMock.mock.callCount(), 0)
})
