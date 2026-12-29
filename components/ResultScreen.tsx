"use client"

import { useEffect, useRef, useState } from "react"
import { friendCopy, inputCopy, resultCopy, shareText } from "@/lib/content"
import type { SongContent } from "@/lib/data"
import { getPlayTime } from "@/lib/play-time"
import { shareOrCopy } from "@/lib/share"
import { AsciiTime } from "./AsciiTime"
import { PressButton } from "./PressButton"

type Props = { content: SongContent } & (
  | { variant: "self"; onFortune: () => void; onStart?: never }
  | { variant: "friend"; onStart: () => void; onFortune?: never }
)

export function ResultScreen({ variant, content, onFortune, onStart }: Props) {
  const [toast, setToast] = useState(false)
  const { song, theme, keywords } = content
  const playTime = getPlayTime(song.lyricStartSec)
  const [manualText, setManualText] = useState<string | null>(null)
  const manualRef = useRef<HTMLElement>(null)
  const isFriend = variant === "friend"

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(false), 2200)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (manualText) manualRef.current?.scrollIntoView({ block: "nearest" })
  }, [manualText])

  const handleShare = async () => {
    const text = shareText(`${window.location.origin}${window.location.pathname}`, content)
    const outcome = await shareOrCopy(text)
    if (outcome === "copied") setToast(true)
    setManualText(outcome === "manual" ? text : null)
  }

  const intro = isFriend ? friendCopy : resultCopy.found

  return (
    <div className="flex flex-1 flex-col gap-4 py-4">
      {isFriend && (
        <p className="border-b-2 border-foreground pb-2 font-serif text-lg font-extrabold">{friendCopy.banner}</p>
      )}

      <p className="flex items-center gap-2 text-sm font-semibold">
        <span aria-hidden="true" className="ascii text-sm font-bold">
          {intro.sheep}
        </span>
        <span>{intro.text}</span>
      </p>

      <section className="flex items-center gap-4">
        {song.cover ? (
          <img
            src={song.cover}
            alt={`${song.title} ${resultCopy.coverLabel}`}
            width={112}
            height={112}
            className="size-28 shrink-0 border-2 border-foreground object-cover"
          />
        ) : (
          <div className="flex size-28 shrink-0 items-center justify-center border-2 border-foreground text-xs">
            {resultCopy.coverLabel}
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="font-serif text-2xl font-extrabold text-balance">{song.title}</h1>
          <p className="text-base">{song.artist}</p>
        </div>
      </section>

      <section className="flex flex-col gap-1 border-t-2 border-foreground pt-3">
        <h2 className="text-xs font-semibold text-foreground">{resultCopy.lyricLabel}</h2>
        <p className="font-serif text-lg font-extrabold">{song.lyric}</p>
      </section>

      <section className="flex flex-col gap-2 border-t-2 border-foreground pt-3">
        <h2 className="text-xs font-semibold text-foreground">{resultCopy.playLabel}</h2>
        <AsciiTime time={playTime.clock} label={playTime.spoken} />
        <p className="text-base font-semibold">{playTime.text}</p>
        <div className="flex flex-col text-sm leading-relaxed text-foreground">
          <p>{resultCopy.playGuide}</p>
          <p>{resultCopy.lyricGuide(playTime.lyricAt)}</p>
        </div>
      </section>

      <section className="flex flex-col gap-2 border-t-2 border-foreground pt-3">
        <p className="font-serif text-lg font-extrabold text-pretty">{theme.oneLine}</p>
        <p className="flex gap-3 text-sm font-semibold">
          {keywords.map((k) => (
            <span key={k}>#{k}</span>
          ))}
        </p>
      </section>

      <div className="mt-auto flex flex-col gap-3 pt-2">
        {isFriend ? (
          <PressButton onClick={onStart} className="text-lg">
            <span>{friendCopy.button}</span>
            <span className="text-xs font-normal">{inputCopy.click}</span>
          </PressButton>
        ) : (
          <>
            <PressButton tone="outline" onClick={onFortune}>
              {resultCopy.fortuneButton}
            </PressButton>
            <PressButton onClick={handleShare} className="text-lg">
              {resultCopy.shareButton}
            </PressButton>
            {manualText && (
              <section ref={manualRef} role="status" className="flex flex-col gap-2 text-sm leading-relaxed">
                <p>{resultCopy.manualCopyGuide}</p>
                <p className="border-2 border-foreground p-3 break-all whitespace-pre-wrap select-all">{manualText}</p>
              </section>
            )}
          </>
        )}
      </div>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 flex justify-center px-4">
        {toast && (
          <p className="animate-toast-in w-full max-w-[398px] border-2 border-primary-foreground bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground">
            <span aria-hidden="true" className="ascii inline">
              {resultCopy.toastSheep}
            </span>{" "}
            {resultCopy.toast}
          </p>
        )}
      </div>
    </div>
  )
}
