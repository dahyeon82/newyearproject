import { getFallbackFortune, type Fortune } from "./data/index.ts"
import type { Saju } from "./saju"

export type FortuneBody = Pick<Fortune, "future" | "love" | "money">

const WAIT_MS = 5000

const isFortuneBody = (value: unknown): value is FortuneBody =>
  typeof value === "object" &&
  value !== null &&
  ["future", "love", "money"].every((key) => typeof (value as Record<string, unknown>)[key] === "string")

async function requestFortune(saju: Pick<Saju, "number" | "elements">): Promise<FortuneBody | null> {
  try {
    // 번호와 오행 개수만 보낸다. (NF-1)
    const response = await fetch(`/api/fortune?n=${saju.number}&e=${saju.elements.join(".")}`)
    if (!response.ok) return null
    const { fortune } = await response.json()
    return isFortuneBody(fortune) ? fortune : null
  } catch {
    return null
  }
}

/**
 * 5초 안에 온 AI 글이나 대비용 글을 한 번만 돌려준다. 늦게 온 AI 글은 버린다.
 * 만 18세 미만이면 서버를 부르지 않는다. (AI-6)
 */
export async function loadFortune(
  saju: Pick<Saju, "number" | "elements">,
  isMinor: boolean,
  waitMs = WAIT_MS,
): Promise<FortuneBody> {
  if (!isMinor) {
    let timer: ReturnType<typeof setTimeout> | undefined
    const timeout = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), waitMs)
    })
    const fortune = await Promise.race([requestFortune(saju), timeout])
    clearTimeout(timer)
    if (fortune) return fortune
  }
  return getFallbackFortune(saju.number)
}
