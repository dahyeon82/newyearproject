"use server"

import { refresh } from "next/cache"
import { cookies } from "next/headers"
import { checkMessage, type MessageErrorCode } from "@/lib/guestbook"
import { addEntry } from "@/lib/guestbook-db"

export type WriteResult = { ok: true } | { ok: false; error: MessageErrorCode | "tooSoon" | "busy" | "failed" }

const WAIT_COOKIE = "guestbook_wait"
const WAIT_SECONDS = 30

export async function writeMessage(value: string): Promise<WriteResult> {
  const check = checkMessage(value)
  if (!check.ok) return check

  // 누가 썼는지는 남기지 않는다. 방금 썼다는 표시만 30초 동안 브라우저에 둔다.
  const cookieStore = await cookies()
  if (cookieStore.has(WAIT_COOKIE)) return { ok: false, error: "tooSoon" }

  try {
    if (!(await addEntry(check.message))) return { ok: false, error: "busy" }
  } catch (error) {
    console.error("방명록 저장 실패", error)
    return { ok: false, error: "failed" }
  }

  cookieStore.set(WAIT_COOKIE, "1", {
    maxAge: WAIT_SECONDS,
    path: "/guestbook",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })
  refresh()
  return { ok: true }
}
