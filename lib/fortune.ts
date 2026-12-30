// AI 운세의 입력 검사, 요청 문구, 답 검사, Gemini 호출. 서버와 스크립트에서만 쓴다.
import { powers, themes } from "./data/themes.ts"
import type { Fortune } from "./data/types"
import { pickPower, type ElementCounts } from "./saju.ts"

export type FortuneText = Pick<Fortune, "future" | "love" | "money">
export type FortuneInput = { number: number; elements: ElementCounts }

const MODEL = "gemini-3.5-flash-lite"
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`

const STEM_NAMES = ["갑목", "을목", "병화", "정화", "무토", "기토", "경금", "신금", "임수", "계수"]
const ELEMENT_NAMES = ["목", "화", "토", "금", "수"]

/**
 * n은 1~50, e는 합이 6 또는 8인 오행 개수다. (AI-3)
 * 실제 사주에서 나올 수 없는 짝도 걸러서, 아무 값이나 넣어 한도를 쓰는 일을 줄인다.
 */
export function parseFortuneInput(params: URLSearchParams): FortuneInput | null {
  if ([...params.keys()].sort().join() !== "e,n") return null
  const n = params.get("n")!
  const e = params.get("e")!
  if (!/^[1-9]\d?$/.test(n) || !/^[0-8](\.[0-8]){4}$/.test(e)) return null
  const number = Number(n)
  if (number > 50) return null
  const elements = e.split(".").map(Number) as ElementCounts
  const total = elements.reduce((sum, count) => sum + count, 0)
  if (total !== 6 && total !== 8) return null
  const dayStem = Math.floor((number - 1) / 5)
  if (elements[Math.floor(dayStem / 2)] === 0) return null
  if (pickPower(elements, dayStem) !== (number - 1) % 5) return null
  return { number, elements }
}

/** 일간, 오행 개수, 키워드, 한 줄 운세, 말투 규칙만 넣는다. (AI-2) 대비용 글은 오행 개수 없이 쓴다. */
export function buildPrompt(number: number, elements: ElementCounts | null): string {
  const themeIndex = Math.floor((number - 1) / 5)
  const theme = themes[themeIndex]
  return [
    "2027년 정미년 신년운세를 한국어로 써 주세요. 받는 사람은 새해를 앞둔 대학생입니다.",
    "",
    `일간: ${STEM_NAMES[themeIndex]}`,
    ...(elements ? [`오행 개수: ${ELEMENT_NAMES.map((name, i) => `${name} ${elements[i]}`).join(", ")}`] : []),
    `키워드: ${theme.keyword}, ${powers[(number - 1) % 5]}`,
    `한 줄 운세: ${theme.oneLine}`,
    "",
    "내용",
    `- 일간${elements ? "과 오행의 균형" : "의 성격"}을 풀이해 미래(future), 연애(love), 금전(money)을 씁니다.`,
    "- 한 줄 운세의 방향과 어긋나지 않게 쓰고, 그 문장을 그대로 옮기지 않습니다.",
    "- 갑목, 계수, 일간, 오행 같은 사주 용어를 쓰지 않고 쉬운 일상의 말로 풀어 씁니다.",
    "- 항목마다 바로 해볼 수 있는 작은 행동을 하나씩 권합니다.",
    "",
    "말투",
    "- 항목마다 2~3문장, 모두 합쳐 100자 안팎으로 씁니다.",
    "- 다정한 '~해요' 말투로 쓰고, 문장은 마침표로 끝냅니다.",
    "- '~양'으로 끝나는 말투, 이모지, 제목, 목록을 쓰지 않습니다.",
    "- 겁주는 표현과 단정적인 예언을 쓰지 않습니다.",
    "- 투자와 건강 조언을 하지 않고, 그 낱말도 쓰지 않습니다.",
    "- 받는 사람을 너, 네, 그대, 당신이라고 부르지 않습니다.",
    "- 연인이 있는지, 성별이 무엇인지 짐작하지 않습니다.",
  ].join("\n")
}

const BANNED =
  /투자|주식|코인|펀드|부동산|대출|도박|복권|로또|건강|질병|질환|병원|수술|치료|다이어트|죽음|죽을|사망|불행|불운|재앙|저주|파산|망하|망할|위험|액운|흉운|이별|교통사고|사고를 당|사고가 [나날]/
const JARGON = /[갑을]목|[병정]화|[무기]토|[경신]금|[임계]수|일간|오행|사주/
const CALLING = /(?:^|\s)(?:너|네|너의|너만의|너는|너에게|그대[가는의를에]?|당신\S*)(?=\s)/
const TYPO = /[기거때]에요/
const SHEEP_ENDING = /양\s*(?:[.!?~…]|$)/

function isGoodText(value: unknown): value is string {
  if (typeof value !== "string") return false
  const text = value.trim()
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim()).length
  return (
    text.length >= 20 && text.length <= 220 && sentences >= 2 && sentences <= 3 &&
    /[.!?]$/.test(text) && !/[\n*#<>]/.test(text) && !BANNED.test(text) &&
    !JARGON.test(text) && !CALLING.test(text) && !TYPO.test(text) && !SHEEP_ENDING.test(text)
  )
}

/** 세 항목이 모두 있고 금지 표현이 없을 때만 글을 돌려준다. */
export function checkFortune(value: unknown): FortuneText | null {
  if (typeof value !== "object" || value === null) return null
  const { future, love, money } = value as Record<string, unknown>
  if (!isGoodText(future) || !isGoodText(love) || !isGoodText(money)) return null
  return { future: future.trim(), love: love.trim(), money: money.trim() }
}

export type FortuneOutcome = { fortune: FortuneText } | { fortune: null; reason: string }

/** 실패해도 오류를 던지지 않는다. reason에는 키나 이용자 입력을 넣지 않는다. */
export async function writeFortune(
  number: number,
  elements: ElementCounts | null,
  { apiKey, timeoutMs, fetcher = fetch }: { apiKey: string; timeoutMs: number; fetcher?: typeof fetch },
): Promise<FortuneOutcome> {
  try {
    const response = await fetcher(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: buildPrompt(number, elements) }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: { future: { type: "STRING" }, love: { type: "STRING" }, money: { type: "STRING" } },
            required: ["future", "love", "money"],
          },
        },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!response.ok) return { fortune: null, reason: `HTTP ${response.status}` }
    const data = await response.json()
    const parts: { text?: string; thought?: boolean }[] = data?.candidates?.[0]?.content?.parts ?? []
    const text = parts.filter((part) => !part.thought).map((part) => part.text ?? "").join("")
    const fortune = checkFortune(JSON.parse(text))
    return fortune ? { fortune } : { fortune: null, reason: "답 검사 탈락" }
  } catch (error) {
    return { fortune: null, reason: error instanceof Error ? error.name : "알 수 없는 오류" }
  }
}
