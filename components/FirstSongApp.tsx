"use client"

import { useState } from "react"
import type { View } from "@/lib/content"
import { InputScreen } from "./InputScreen"
import { CountingSheep } from "./CountingSheep"
import { ResultScreen } from "./ResultScreen"
import { FortuneScreen } from "./FortuneScreen"

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function FirstSongApp({ initialView }: { initialView: View }) {
  const [view, setView] = useState<View>(initialView)
  const [countingPaused, setCountingPaused] = useState(initialView === "counting")

  const go = (next: View) => {
    setView(next)
    window.scrollTo({ top: 0 })
  }

  const handleSubmit = () => {
    setCountingPaused(false)
    go(prefersReducedMotion() ? "result" : "counting")
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-4">
      {view === "input" && <InputScreen onSubmit={handleSubmit} />}
      {view === "counting" && <CountingSheep paused={countingPaused} onDone={() => go("result")} />}
      {view === "result" && <ResultScreen variant="self" onFortune={() => go("fortune")} />}
      {view === "friend" && <ResultScreen variant="friend" onStart={() => go("input")} />}
      {view === "fortune" && <FortuneScreen onBack={() => go("result")} />}
    </main>
  )
}
