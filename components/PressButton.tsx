import type { ButtonHTMLAttributes } from "react"
import { cn } from "@/lib/utils"

type Tone = "primary" | "outline" | "text"
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }

/** 버튼처럼 보이는 링크에도 쓴다. */
export const pressButtonClass = (tone: Tone, className?: string) =>
  cn(
    "flex min-h-13 w-full items-center justify-center gap-1.5 border-2 px-4 text-base font-semibold transition-transform duration-75 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none",
    tone === "primary" && "border-primary bg-primary text-primary-foreground",
    tone === "outline" && "border-foreground bg-background text-foreground",
    tone === "text" && "border-transparent text-foreground underline underline-offset-4",
    className,
  )

export function PressButton({ tone = "primary", className, type = "button", ...props }: Props) {
  return <button type={type} className={pressButtonClass(tone, className)} {...props} />
}
