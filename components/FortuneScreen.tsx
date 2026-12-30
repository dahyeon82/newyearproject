import type { CSSProperties } from "react"
import { fortuneCopy, homeButton } from "@/lib/content"
import type { SongContent } from "@/lib/data"
import type { FortuneBody } from "@/lib/fortune-client"
import type { Saju } from "@/lib/saju"
import { cn } from "@/lib/utils"
import { AsciiSheep } from "./AsciiSheep"
import { Barcode } from "./Barcode"
import { GuestbookLink } from "./GuestbookLink"
import { PressButton } from "./PressButton"

const TEETH = 24
const DEPTH = 8

function receiptClip() {
  const step = 100 / TEETH
  const top: string[] = []
  const bottom: string[] = []
  for (let i = 0; i <= TEETH; i++) {
    const x = (i * step).toFixed(3)
    top.push(`${x}% ${i % 2 === 0 ? DEPTH : 0}px`)
    bottom.unshift(`${x}% calc(100% - ${i % 2 === 0 ? DEPTH : 0}px)`)
  }
  return `polygon(${[...top, ...bottom].join(", ")})`
}

const clipStyle = { "--receipt-clip": receiptClip() } as CSSProperties

/** 문장이 끝나는 곳에서 나눈다. */
const splitSentences = (text: string) => text.replace(/([.!?])\s+/g, "$1\n").split("\n")

const Sentences = ({ text, className }: { text: string; className: string }) => (
  <p className={cn("flex flex-col leading-relaxed", className)}>
    {splitSentences(text).map((sentence, i) => (
      <span key={i} className="text-balance">
        {sentence}
      </span>
    ))}
  </p>
)

const Divider = () => <hr className="border-0 border-t-2 border-dashed border-primary-foreground" />

/** fortune이 null이면 글을 기다리는 중이다. */
type Props = { saju: Saju; content: SongContent; fortune: FortuneBody | null; onBack: () => void; onHome: () => void }

export function FortuneScreen({ saju, content, fortune, onBack, onHome }: Props) {
  return (
    <div className="flex flex-1 flex-col gap-5 pt-4 pb-6">
      <div className="flex justify-end">
        <GuestbookLink />
      </div>
      <article
        style={clipStyle}
        className="receipt-edge flex flex-col gap-4 bg-primary px-5 pt-8 pb-9 text-primary-foreground"
      >
        <header className="flex flex-col gap-2">
          <h1 className="text-center text-base font-semibold tracking-wide">{fortuneCopy.title}</h1>
          <div className="flex justify-between text-xs">
            <span>{fortuneCopy.issuer}</span>
            <span className="tabular-nums">No. {String(saju.number).padStart(3, "0")}</span>
          </div>
        </header>

        <Divider />

        <p className="py-2 text-center font-display text-2xl leading-snug text-balance">
          {content.theme.oneLine}
        </p>

        <Divider />

        <section aria-live="polite" aria-busy={!fortune} className="flex flex-col gap-3">
          {!fortune && (
            <div className="flex flex-col items-center gap-3 py-4 text-sm">
              <AsciiSheep className="h-[51px] w-[66px]" />
              <p>{fortuneCopy.waiting}</p>
            </div>
          )}
          {fortune && fortuneCopy.sections.map((s) => (
            <div key={s.label} className="flex flex-col gap-1">
              <h2 className="text-sm font-semibold">{s.label}</h2>
              <Sentences text={fortune[s.key]} className="gap-0.5 text-sm" />
            </div>
          ))}
          {fortune && <p className="text-right text-xs">{fortuneCopy.aiNote}</p>}
        </section>

        <Divider />

        <section className="flex flex-col gap-1">
          <h2 className="text-sm font-semibold">{fortuneCopy.reasonLabel}</h2>
          <Sentences text={content.song.reason} className="gap-1 text-base font-semibold" />
        </section>

        <Divider />

        <section className="flex flex-col gap-1 text-xs">
          <p>
            {fortuneCopy.sajuLabel} {saju.pillars.join(" ")}
          </p>
          <p className="flex flex-wrap items-center gap-x-2">
            {fortuneCopy.elements.map((el, i) => (
              <span key={el.name} className="flex items-center gap-1">
                <span>{el.name}</span>
                <span aria-hidden="true">{el.emoji.repeat(saju.elements[i]) || "-"}</span>
                <span className="sr-only">{saju.elements[i]}개</span>
              </span>
            ))}
          </p>
        </section>

        <Divider />

        <dl className="flex flex-col gap-1.5 text-sm">
          {fortuneCopy.totals.map((row) => (
            <div key={row.label} className="flex justify-between gap-4">
              <dt>{row.label}</dt>
              <dd className="text-right font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>

        <Divider />

        <Barcode />
      </article>

      <div className="flex flex-col gap-3">
        <PressButton tone="outline" onClick={onBack}>
          {fortuneCopy.back}
        </PressButton>
        <PressButton tone="text" onClick={onHome}>
          {homeButton}
        </PressButton>
        <p className="text-center text-xs leading-relaxed text-foreground">{fortuneCopy.disclaimer}</p>
      </div>
    </div>
  )
}
