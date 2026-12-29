"use client"

import { useEffect, useEffectEvent, useState } from "react"
import { countingCopy } from "@/lib/content"

export function CountingSheep({ paused, onDone }: { paused: boolean; onDone: () => void }) {
  const [step, setStep] = useState(0)
  const finish = useEffectEvent(() => onDone())

  useEffect(() => {
    const tick = setInterval(() => setStep((s) => s + 1), countingCopy.stepMs)
    if (paused) return () => clearInterval(tick)
    const done = setTimeout(() => finish(), countingCopy.totalMs)
    return () => {
      clearInterval(tick)
      clearTimeout(done)
    }
  }, [paused])

  const status = countingCopy.status[step % countingCopy.status.length]

  return (
    <button
      type="button"
      onClick={paused ? undefined : onDone}
      aria-busy="true"
      className="flex flex-1 cursor-default flex-col items-center justify-center gap-8 py-16 text-center focus:outline-none"
    >
      <div aria-hidden="true" className="flex w-full flex-col items-start gap-3 overflow-hidden">
        {countingCopy.sheep.map((s, i) => (
          <pre
            key={i}
            className="ascii animate-sheep-hop text-2xl font-bold"
            style={{ animationDelay: `${i * 0.4}s`, marginLeft: `${i * 18}%` }}
          >
            {s}
          </pre>
        ))}
      </div>
      <p className="font-serif text-xl font-extrabold">
        {countingCopy.counts.map((c, i) => (
          <span key={c} className="animate-fade-in" style={{ animationDelay: `${i * 0.4 + 0.2}s` }}>
            {i > 0 && " "}
            {c}
          </span>
        ))}
      </p>
      <p role="status" className="border-2 border-foreground px-4 py-2 text-sm font-semibold">
        {status}
      </p>
    </button>
  )
}
