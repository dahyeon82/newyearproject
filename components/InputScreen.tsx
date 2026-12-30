"use client"

import { useRef, useState, type FormEvent } from "react"
import {
  birthError,
  brand,
  defaultFace,
  guestbookCopy,
  inputCopy,
  timeError,
  unknownTimeCheer,
  type SheepLine,
} from "@/lib/content"
import { checkBirth } from "@/lib/birth"
import type { BirthDate, BirthTime } from "@/lib/saju"
import { cn } from "@/lib/utils"
import { AsciiSheep } from "./AsciiSheep"
import { PressButton } from "./PressButton"

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"))
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"))

export type InputValue = { birth: string; hour: string; minute: string; unknownTime: boolean }
export const emptyInput: InputValue = { birth: "", hour: "", minute: "", unknownTime: false }

type Props = {
  value: InputValue
  onChange: (value: InputValue) => void
  onSubmit: (birth: BirthDate, time: BirthTime | null) => void
}

const fieldBase =
  "min-h-13 w-full border-2 border-foreground bg-background px-3 text-base text-foreground placeholder:text-foreground/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"

export function InputScreen({ value, onChange, onSubmit }: Props) {
  const { birth, hour, minute, unknownTime } = value
  const update = (patch: Partial<InputValue>) => onChange({ ...value, ...patch })
  const birthRef = useRef<HTMLInputElement>(null)
  const hourRef = useRef<HTMLSelectElement>(null)
  const minuteRef = useRef<HTMLSelectElement>(null)

  // 오류는 한 번에 하나만 둔다. 고치기 시작하면 지운다.
  const [error, setError] = useState<({ field: "birth" | "time" } & SheepLine) | null>(null)
  const birthErr = error?.field === "birth" ? error : null
  const timeErr = error?.field === "time" ? error : null
  const clearError = (field: "birth" | "time") => setError((e) => (e?.field === field ? null : e))

  // 양은 한 화면에 한마디만 한다. 오류 → 응원 → 인사말 순서다.
  const cheer = !error && unknownTime ? unknownTimeCheer : null
  const line = error ?? cheer
  const face = line?.face ?? defaultFace

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const check = checkBirth(birth)
    if (!check.ok) {
      setError({ field: "birth", ...birthError(check.error, birth) })
      birthRef.current?.focus()
      return
    }
    if (!unknownTime && (hour === "" || minute === "")) {
      setError({ field: "time", ...timeError })
      const emptyField = hour === "" ? hourRef : minuteRef
      emptyField.current?.focus()
      return
    }
    setError(null)
    onSubmit(check.birth, unknownTime ? null : { hour: Number(hour), minute: Number(minute) })
  }

  return (
    <div className="flex flex-1 flex-col gap-6 py-4 short:gap-4">
      <header className="flex items-center justify-between border-b-2 border-foreground pb-3">
        <h1 className="font-display text-xl">{brand.name}</h1>
        <div className="flex items-center gap-3">
          {/* next/link를 쓰지 않는다. 친구 링크로 들어온 뒤 돌아오면 Next.js가 기억한 ?s= 화면이 다시 나올 수 있다. */}
          {/* 머리글 높이는 그대로 두고 누를 수 있는 범위만 위아래로 넓힌다. */}
          <a
            href="/guestbook"
            className="relative border-2 border-foreground px-2.5 text-sm font-semibold after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {guestbookCopy.link}
          </a>
          <span className="text-base font-bold">{brand.year}</span>
        </div>
      </header>

      <section className="flex flex-col items-center gap-4">
        {/* 말풍선이 숨으면 양이 그 자리까지 가운데로 내려온다. (말풍선 53px + 간격 16px)의 절반이다. */}
        <AsciiSheep eyes={face.eyes} mouth={face.mouth} className={cn(line && "translate-y-[35px]")} />
        {/* 자리는 남겨 둔다. 없애면 오류가 날 때 입력칸이 움직인다. */}
        <div
          className={cn("relative w-full border-2 border-foreground px-4 py-3 text-center", line && "invisible")}
        >
          <span
            aria-hidden="true"
            className="absolute -top-[9px] left-1/2 size-4 -translate-x-1/2 rotate-45 border-t-2 border-l-2 border-foreground bg-background"
          />
          <p className="relative font-semibold leading-relaxed">{inputCopy.greeting}</p>
        </div>
      </section>

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6 short:gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="birth" className="text-sm font-semibold">
            {inputCopy.birthLabel}
          </label>
          <input
            ref={birthRef}
            id="birth"
            name="birth"
            inputMode="numeric"
            autoComplete="bday"
            pattern="[0-9]*"
            maxLength={8}
            placeholder="19950315"
            value={birth}
            onChange={(e) => {
              update({ birth: e.target.value.replace(/\D/g, "").slice(0, 8) })
              clearError("birth")
            }}
            aria-invalid={birthErr ? true : undefined}
            aria-describedby="birth-help"
            className={cn(fieldBase, "tabular-nums")}
          />
          <p
            id="birth-help"
            aria-live="polite"
            className={cn("text-sm leading-relaxed", birthErr ? "font-semibold text-primary" : "text-foreground")}
          >
            {birthErr ? birthErr.message : inputCopy.birthHelp}
          </p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold">{inputCopy.timeLabel}</legend>
          <div className="flex items-stretch gap-2">
            <div
              className={cn(
                "flex flex-1 items-center gap-1 transition-opacity motion-reduce:transition-none",
                unknownTime && "opacity-40",
              )}
            >
              <select
                ref={hourRef}
                aria-label="시"
                value={hour}
                disabled={unknownTime}
                onChange={(e) => {
                  update({ hour: e.target.value })
                  clearError("time")
                }}
                aria-invalid={timeErr ? true : undefined}
                aria-describedby="time-help"
                className={cn(fieldBase, "appearance-none text-center tabular-nums")}
              >
                <option value="">--</option>
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
              <span aria-hidden="true" className="text-lg font-bold">
                :
              </span>
              <select
                ref={minuteRef}
                aria-label="분"
                value={minute}
                disabled={unknownTime}
                onChange={(e) => {
                  update({ minute: e.target.value })
                  clearError("time")
                }}
                aria-invalid={timeErr ? true : undefined}
                aria-describedby="time-help"
                className={cn(fieldBase, "appearance-none text-center tabular-nums")}
              >
                <option value="">--</option>
                {MINUTES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              aria-pressed={unknownTime}
              onClick={() => {
                update({ unknownTime: !unknownTime })
                clearError("time")
              }}
              className={cn(
                "min-h-13 shrink-0 border-2 px-4 text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                unknownTime
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-foreground bg-background text-foreground",
              )}
            >
              {inputCopy.timeUnknown}
            </button>
          </div>
          <p
            id="time-help"
            aria-live="polite"
            className={cn("text-sm leading-relaxed", timeErr || cheer ? "font-semibold text-primary" : "text-foreground")}
          >
            {timeErr?.message ?? cheer?.message ?? inputCopy.timeHelp}
          </p>
        </fieldset>

        <div className="flex flex-col gap-3">
          <PressButton type="submit" className="text-lg">
            <span>{inputCopy.submit}</span>
            <span className="text-xs font-normal">{inputCopy.click}</span>
          </PressButton>
          <p className="text-center text-xs leading-relaxed text-foreground">{inputCopy.privacy}</p>
        </div>
      </form>
    </div>
  )
}
