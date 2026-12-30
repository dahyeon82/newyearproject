import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"
import { GuestbookForm } from "@/components/GuestbookForm"
import { pressButtonClass } from "@/components/PressButton"
import { guestbookCopy, homeButton } from "@/lib/content"
import { formatWrittenAt } from "@/lib/guestbook"
import { listEntries } from "@/lib/guestbook-db"

export const metadata: Metadata = { title: guestbookCopy.pageTitle }

export default function GuestbookPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-6 px-4 py-4">
      <header className="border-b-2 border-foreground pb-3">
        <h1 className="font-display text-xl">{guestbookCopy.title}</h1>
      </header>
      <GuestbookForm />
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">{guestbookCopy.listLabel}</h2>
        <Suspense fallback={<p className="text-sm">{guestbookCopy.loading}</p>}>
          <Entries />
        </Suspense>
      </section>
      <a href="/" className={pressButtonClass("text")}>
        {homeButton}
      </a>
    </main>
  )
}

async function Entries() {
  await connection()
  const entries = await listEntries().catch((error: unknown) => {
    console.error("방명록 읽기 실패", error)
    return null
  })
  if (!entries) return <p className="text-sm font-semibold text-primary">{guestbookCopy.listFailed}</p>
  if (entries.length === 0) return <p className="text-sm">{guestbookCopy.empty}</p>

  return (
    <ul className="flex flex-col gap-3">
      {entries.map(({ id, message, writtenAt }) => (
        <li key={id} className="flex flex-col gap-2 border-2 border-foreground p-3">
          <p className="text-base leading-relaxed whitespace-pre-wrap">{message}</p>
          <time dateTime={writtenAt.toISOString()} className="text-xs tabular-nums">
            {formatWrittenAt(writtenAt)}
          </time>
        </li>
      ))}
    </ul>
  )
}
