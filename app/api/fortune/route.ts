import type { NextRequest } from "next/server"
import { parseFortuneInput, writeFortune } from "@/lib/fortune"

export const maxDuration = 10

// 유럽경제지역, 스위스, 영국. Gemini 약관이 이 지역 이용자에게 무료 서비스를 허용하지 않는다.
const BLOCKED_COUNTRIES = new Set(
  (
    "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE " +
    "IS LI NO CH GB AX GF GP MF MQ RE YT"
  ).split(" "),
)

const VARY = "X-Vercel-IP-Country"
const noStore = { "Cache-Control": "no-store", Vary: VARY }

/** 글을 못 쓰면 fortune이 null이다. 브라우저는 이때 대비용 글을 보여준다. */
export async function GET(request: NextRequest) {
  const input = parseFortuneInput(request.nextUrl.searchParams)
  if (!input) return Response.json({ fortune: null }, { status: 400, headers: noStore })

  const country = request.headers.get("x-vercel-ip-country")
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey || (country && BLOCKED_COUNTRIES.has(country))) {
    return Response.json({ fortune: null }, { headers: noStore })
  }

  // 브라우저는 5초만 기다리지만, 조금 늦은 답도 캐시에 남겨 다음 사람이 쓰게 한다.
  const deadline = Date.now() + 8000
  const write = () =>
    writeFortune(input.number, input.elements, { apiKey, timeoutMs: Math.max(deadline - Date.now(), 1) })
  let outcome = await write()
  // 503은 Gemini가 잠깐 붐빈다는 뜻이라, 브라우저가 기다리는 동안이면 한 번 더 부른다.
  if (!outcome.fortune && outcome.reason === "HTTP 503" && deadline - Date.now() > 5000) outcome = await write()
  if (!outcome.fortune) {
    console.warn(`운세를 쓰지 못함: ${outcome.reason}`)
    return Response.json({ fortune: null }, { headers: noStore })
  }

  // CDN에만 7일 보관한다. 나라별로 나눠 보관해 막은 지역에 캐시된 글이 나가지 않게 한다.
  return Response.json(
    { fortune: outcome.fortune },
    { headers: { "Cache-Control": "no-store", "Vercel-CDN-Cache-Control": "max-age=604800", Vary: VARY } },
  )
}
