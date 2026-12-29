import type { ButtonHTMLAttributes } from "react"
import { cn } from "@/lib/utils"

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "outline"
}

export function PressButton({ tone = "primary", className, type = "button", ...props }: Props) {
  return (
    <button
      type={type}
      className={cn(
        "flex min-h-13 w-full items-center justify-center gap-1.5 border-2 px-4 text-base font-semibold transition-transform duration-75 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none",
        tone === "primary"
          ? "border-primary bg-primary text-primary-foreground"
          : "border-foreground bg-background text-foreground",
        className,
      )}
      {...props}
    />
  )
}
