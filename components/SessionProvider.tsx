"use client"

import { createContext, use, useState, type Dispatch, type ReactNode, type SetStateAction } from "react"
import type { SongContent } from "@/lib/data"
import type { FortuneBody } from "@/lib/fortune-client"
import type { Saju } from "@/lib/saju"
import { emptyInput, type InputValue } from "./InputScreen"

/** 브라우저 메모리에만 둔다. 주소, 방문 기록, 저장소에 넣지 않는다. (NF-1) */
export type Result = { saju: Saju; content: SongContent; fortune: FortuneBody | null }

type Session = {
  input: InputValue
  setInput: Dispatch<SetStateAction<InputValue>>
  result: Result | null
  setResult: Dispatch<SetStateAction<Result | null>>
}

const SessionContext = createContext<Session | null>(null)

/** 방명록에 다녀와도 입력값과 결과가 남도록 페이지보다 위에 둔다. 새로고침하면 사라진다. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [input, setInput] = useState(emptyInput)
  const [result, setResult] = useState<Result | null>(null)
  return <SessionContext value={{ input, setInput, result, setResult }}>{children}</SessionContext>
}

export function useSession(): Session {
  const session = use(SessionContext)
  if (!session) throw new Error("SessionProvider 안에서만 쓸 수 있습니다.")
  return session
}
