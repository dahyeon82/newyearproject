"use client"

import { useEffect, useRef, useState } from "react"
import { isMinor } from "@/lib/birth"
import { getSongContent, type Song, type SongContent } from "@/lib/data"
import { loadFortune } from "@/lib/fortune-client"
import { calculateSaju, type BirthDate, type BirthTime } from "@/lib/saju"
import { CountingSheep } from "./CountingSheep"
import { FortuneScreen } from "./FortuneScreen"
import { InputScreen } from "./InputScreen"
import { ResultScreen } from "./ResultScreen"
import { useSession, type Result } from "./SessionProvider"

type Screen = "input" | "friend" | "result" | "fortune"

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// 방문 기록에는 화면 이름만 더한다. Next.js가 넣어 둔 값은 그대로 둔다.
const withScreen = (screen: Screen) => ({ ...window.history.state, screen })

/**
 * 방명록에서 뒤로 왔으면 떠날 때의 화면을 연다. 새로고침했으면 결과가 없으므로 첫 화면이다.
 * Next.js가 예전 ?s= 자료를 다시 줄 수 있어 친구용 화면은 지금 주소도 확인한다.
 */
function startScreen(friend: SongContent | null, result: Result | null): Screen {
  if (typeof window !== "undefined") {
    const last = window.history.state?.screen
    if (result && (last === "result" || last === "fortune")) return last
    if (!window.location.search) return "input"
  }
  return friend ? "friend" : "input"
}

export function FirstSongApp({ songs, friend }: { songs: Song[]; friend: SongContent | null }) {
  const { input, setInput, result, setResult } = useSession()
  const [firstScreen] = useState<Screen>(() => startScreen(friend, result))
  const [screen, setScreen] = useState<Screen>(firstScreen)
  const [counting, setCounting] = useState(false)

  // 새로고침하면 결과가 없으므로 지금 기록을 실제로 연 화면으로 고쳐 쓴다.
  useEffect(() => {
    window.history.replaceState(withScreen(firstScreen), "")
  }, [firstScreen])

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (window.location.pathname !== "/") return
      let next: Screen = event.state?.screen ?? (friend && window.location.search ? "friend" : "input")
      if (next === "friend" && !friend) next = "input"
      if ((next === "result" || next === "fortune") && !result) {
        next = "input"
        window.history.replaceState(withScreen(next), "")
      }
      setCounting(false)
      setScreen(next)
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [friend, result])

  // 화면이 바뀌면 맨 위로 올리고, 화면 읽기가 새 화면부터 읽도록 초점을 옮긴다.
  const mainRef = useRef<HTMLElement>(null)
  const shown = useRef({ screen, counting })
  useEffect(() => {
    if (shown.current.screen === screen && shown.current.counting === counting) return
    shown.current = { screen, counting }
    window.scrollTo({ top: 0 })
    mainRef.current?.focus({ preventScroll: true })
  }, [screen, counting])

  const push = (next: Screen) => {
    window.history.pushState(withScreen(next), "")
    setScreen(next)
  }

  const handleSubmit = (birth: BirthDate, time: BirthTime | null) => {
    const saju = calculateSaju(birth, time)
    const content = getSongContent(songs, saju.number)
    setResult({ saju, content, fortune: null })
    // 운세를 보기 전에 미리 요청한다. 그 사이 다른 생일을 넣었으면 앞의 글은 버린다.
    void loadFortune(saju, isMinor(birth)).then((fortune) =>
      setResult((current) => (current?.saju === saju ? { ...current, fortune } : current)),
    )
    // 양 세기는 결과 화면 위에 잠깐 보여줄 뿐이라 방문 기록에 남지 않는다.
    setCounting(!prefersReducedMotion())
    push("result")
  }

  const handleStart = () => {
    window.history.replaceState(withScreen("input"), "", window.location.pathname)
    setScreen("input")
  }

  return (
    <main ref={mainRef} tabIndex={-1} className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-4 outline-none">
      {screen === "input" && <InputScreen value={input} onChange={setInput} onSubmit={handleSubmit} />}
      {screen === "friend" && friend && <ResultScreen variant="friend" content={friend} onStart={handleStart} />}
      {screen === "result" && result && counting && <CountingSheep onDone={() => setCounting(false)} />}
      {screen === "result" && result && !counting && (
        <ResultScreen
          variant="self"
          content={result.content}
          onFortune={() => push("fortune")}
          onHome={() => window.history.back()}
        />
      )}
      {screen === "fortune" && result && (
        <FortuneScreen
          saju={result.saju}
          content={result.content}
          fortune={result.fortune}
          onBack={() => window.history.back()}
          // 기록은 입력 → 결과 → 운세 순서라서 두 칸 뒤가 첫 화면이다.
          onHome={() => window.history.go(-2)}
        />
      )}
    </main>
  )
}
