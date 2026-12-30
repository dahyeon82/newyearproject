"use client"

import { useRef, useState, useTransition, type FormEvent } from "react"
import { writeMessage, type WriteResult } from "@/app/guestbook/actions"
import { guestbookCopy, guestbookErrors } from "@/lib/content"
import { checkMessage, cleanMessage, MAX_MESSAGE_LENGTH, messageLength } from "@/lib/guestbook"
import { cn } from "@/lib/utils"
import { PressButton } from "./PressButton"

export function GuestbookForm() {
  const [value, setValue] = useState("")
  const [result, setResult] = useState<WriteResult | null>(null)
  const [pending, startTransition] = useTransition()
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const error = result && !result.ok ? guestbookErrors[result.error] : null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (pending) return
    const check = checkMessage(value)
    if (!check.ok) {
      setResult(check)
      fieldRef.current?.focus()
      return
    }
    setResult(null)
    startTransition(async () => {
      // 실패하면 쓰던 글을 그대로 둔다.
      const next = await writeMessage(check.message).catch((): WriteResult => ({ ok: false, error: "failed" }))
      startTransition(() => {
        setResult(next)
        if (next.ok) setValue("")
      })
    })
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex items-end justify-between">
        <label htmlFor="message" className="text-sm font-semibold">
          {guestbookCopy.label}
        </label>
        <span className="text-xs tabular-nums">
          {messageLength(cleanMessage(value))}/{MAX_MESSAGE_LENGTH}
        </span>
      </div>
      <textarea
        ref={fieldRef}
        id="message"
        rows={4}
        value={value}
        readOnly={pending}
        placeholder={guestbookCopy.placeholder}
        onChange={(e) => {
          setValue(e.target.value)
          setResult(null)
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby="message-help message-status"
        className="w-full resize-none border-2 border-foreground bg-background p-3 text-base leading-relaxed text-foreground placeholder:text-foreground/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      />
      <p id="message-help" className="text-xs leading-relaxed">
        {guestbookCopy.notice}
      </p>
      <p
        id="message-status"
        aria-live="polite"
        className={cn("text-sm font-semibold text-primary", !error && !result?.ok && "sr-only")}
      >
        {error ?? (result?.ok ? guestbookCopy.done : "")}
      </p>
      <PressButton type="submit" aria-disabled={pending} className="text-lg">
        {pending ? guestbookCopy.pending : guestbookCopy.submit}
      </PressButton>
    </form>
  )
}
