"use client"

import { useState, type FormEvent } from "react"
import { birthErrors, brand, defaultFace, inputCopy, timeError, type SheepFace } from "@/lib/content"
import { cn } from "@/lib/utils"
import { AsciiSheep } from "./AsciiSheep"
import { PressButton } from "./PressButton"

type BirthError = (typeof birthErrors)[keyof typeof birthErrors]

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"))
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"))

function validateBirth(value: string): BirthError | null {
  if (!/^\d{8}$/.test(value)) return birthErrors.length
  const y = Number(value.slice(0, 4))
  const m = Number(value.slice(4, 6))
  const d = Number(value.slice(6, 8))
  if (y < 1900) return birthErrors.tooOld
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return birthErrors.invalid
  }
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (date > today) return birthErrors.future
  return null
}

const fieldBase =
  "min-h-13 w-full border-2 border-foreground bg-background px-3 text-base text-foreground placeholder:text-foreground/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"

export function InputScreen({ onSubmit }: { onSubmit: () => void }) {
  const [birth, setBirth] = useState("")
  const [hour, setHour] = useState("")
  const [minute, setMinute] = useState("")
  const [unknownTime, setUnknownTime] = useState(false)
  const [birthErr, setBirthErr] = useState<BirthError | null>(null)
  const [timeErr, setTimeErr] = useState(false)

  const face: SheepFace = birthErr?.face ?? (timeErr ? timeError.face : defaultFace)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const bErr = validateBirth(birth)
    const tErr = !unknownTime && (hour === "" || minute === "")
    setBirthErr(bErr)
    setTimeErr(tErr)
    if (!bErr && !tErr) onSubmit()
  }

  return (
    <div className="flex flex-1 flex-col gap-6 py-4">
      <header className="flex items-center justify-between border-b-2 border-foreground pb-3">
        <h1 className="font-serif text-xl font-extrabold">{brand.name}</h1>
        <span className="font-mono text-base font-bold">{brand.year}</span>
      </header>

      <section className="flex flex-col items-center gap-4">
        <AsciiSheep eyes={face.eyes} mouth={face.mouth} className="text-[19px] font-bold" />
        <div className="relative w-full border-2 border-foreground px-4 py-3 text-center">
          <span
            aria-hidden="true"
            className="absolute -top-[9px] left-1/2 size-4 -translate-x-1/2 rotate-45 border-t-2 border-l-2 border-foreground bg-background"
          />
          <p className="relative font-semibold leading-relaxed">{inputCopy.greeting}</p>
        </div>
      </section>

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="birth" className="text-sm font-semibold">
            {inputCopy.birthLabel}
          </label>
          <input
            id="birth"
            name="birth"
            inputMode="numeric"
            autoComplete="bday"
            pattern="[0-9]*"
            maxLength={8}
            placeholder="19950315"
            value={birth}
            onChange={(e) => setBirth(e.target.value.replace(/\D/g, "").slice(0, 8))}
            aria-invalid={birthErr ? true : undefined}
            aria-describedby="birth-help"
            className={cn(fieldBase, "font-mono tracking-widest")}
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
                aria-label="시"
                value={hour}
                disabled={unknownTime}
                onChange={(e) => setHour(e.target.value)}
                aria-invalid={timeErr ? true : undefined}
                aria-describedby="time-help"
                className={cn(fieldBase, "appearance-none text-center font-mono")}
              >
                <option value="">--</option>
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
              <span aria-hidden="true" className="font-mono text-lg font-bold">
                :
              </span>
              <select
                aria-label="분"
                value={minute}
                disabled={unknownTime}
                onChange={(e) => setMinute(e.target.value)}
                aria-invalid={timeErr ? true : undefined}
                aria-describedby="time-help"
                className={cn(fieldBase, "appearance-none text-center font-mono")}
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
                setUnknownTime((v) => !v)
                setTimeErr(false)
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
            className={cn("text-sm leading-relaxed", timeErr ? "font-semibold text-primary" : "text-foreground")}
          >
            {timeErr ? timeError.message : inputCopy.timeHelp}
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
