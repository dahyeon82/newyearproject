import { cn } from "@/lib/utils"

export type SheepExpression = "default" | "surprised" | "blank" | "smile"

// 22x17 pixel sheep (B안):
// .=empty, O=outline(#5C0813), W=white(#FFFFFF), Y=horn yellow(#FFE16B), B=blush(#FF9FA3), S=shadow(#8F0B1B)
const BASE_GRID = [
  ".....OO......OO.......",
  "....OYYO....OYYO......",
  "....OYYO....OYYO......",
  "....OOOOOOOOOOOO......",
  "...OOWWWWWWWWWWWOO....",
  "..OOWWWWWWWWWWWWWOO...",
  ".OWWWWWWWWWWWWWWWWWOO.",
  "OOWWWWWWWWWWWWWWWWWOWO",
  ".OOWWWWWWWWWWWWWWWWOO.",
  "..OWWWWWWWWWWWWWWWWO..",
  "..OWWWWWWWWWWWWWWWWO..",
  ".OWWWWWWWWWWWWWWWWW...",
  "OWOOWWWWWWWWWWWWWWWO..",
  ".O.OOWWWWWWWWWWWWOO...",
  "....OOWOOWWOOWOOWO....",
  "....OOOOO..OOOOOOO....",
  "....SSSSS..SSSSSSS....",
]

const HORN_STRIPES: ReadonlyArray<readonly [number, number, keyof typeof COLORS]> = [
  [5, 2, "O"],
  [6, 2, "O"],
  [13, 2, "O"],
  [14, 2, "O"],
]

const COLORS = {
  O: "#5C0813",
  W: "#FFFFFF",
  Y: "#FFE16B",
  B: "#FF9FA3",
  S: "#8F0B1B",
} as const

const FACES: Record<SheepExpression, ReadonlyArray<readonly [number, number, keyof typeof COLORS]>> = {
  default: [
    [8, 8, "O"], [9, 8, "O"], [8, 9, "O"], [9, 9, "W"],
    [14, 8, "O"], [15, 8, "O"], [14, 9, "O"], [15, 9, "W"],
    [8, 7, "O"], [9, 7, "W"],
    [14, 7, "O"], [15, 7, "W"],
    [7, 10, "B"], [8, 10, "B"], [15, 10, "B"], [16, 10, "B"],
    [11, 10, "O"], [12, 11, "O"], [13, 10, "O"],
  ],
  surprised: [
    [8, 7, "O"], [9, 7, "O"], [8, 8, "W"], [9, 8, "O"], [8, 9, "O"], [9, 9, "O"],
    [14, 7, "O"], [15, 7, "O"], [14, 8, "W"], [15, 8, "O"], [14, 9, "O"], [15, 9, "O"],
    [7, 10, "B"], [8, 10, "B"], [15, 10, "B"], [16, 10, "B"],
    [11, 10, "O"], [12, 10, "O"], [11, 11, "O"], [12, 11, "O"],
  ],
  blank: [
    [8, 8, "O"], [9, 8, "O"], [10, 8, "O"],
    [14, 8, "O"], [15, 8, "O"], [16, 8, "O"],
    [7, 10, "B"], [8, 10, "B"], [15, 10, "B"], [16, 10, "B"],
    [11, 10, "O"], [12, 10, "O"], [13, 10, "O"],
  ],
  smile: [
    [8, 8, "O"], [9, 7, "O"], [10, 8, "O"],
    [14, 8, "O"], [15, 7, "O"], [16, 8, "O"],
    [7, 10, "B"], [8, 10, "B"], [15, 10, "B"], [16, 10, "B"],
    [11, 10, "O"], [12, 11, "O"], [13, 10, "O"],
  ],
}

function resolveExpression(eyes?: string, expression?: SheepExpression): SheepExpression {
  if (expression) return expression
  if (!eyes) return "default"
  const compact = eyes.replace(/\s+/g, "")
  if (compact === "OO") return "surprised"
  if (compact === "--") return "blank"
  if (compact === "^^") return "smile"
  return "default"
}

export function AsciiSheep({
  eyes,
  mouth: _mouth,
  expression,
  className,
}: {
  eyes?: string
  mouth?: string
  expression?: SheepExpression
  className?: string
}) {
  const expr = resolveExpression(eyes, expression)
  const extras = [...HORN_STRIPES, ...FACES[expr]]

  return (
    <svg
      viewBox="0 0 22 17"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn("h-[146px] w-[189px] shrink-0", className)}
    >
      {BASE_GRID.map((row, y) =>
        [...row].map((ch, x) => {
          if (ch === "." || !(ch in COLORS)) return null
          return (
            <rect
              key={`b-${x}-${y}`}
              x={x}
              y={y}
              width="1"
              height="1"
              fill={COLORS[ch as keyof typeof COLORS]}
            />
          )
        }),
      )}
      {extras.map(([x, y, c], i) => (
        <rect key={`e-${i}`} x={x} y={y} width="1" height="1" fill={COLORS[c]} />
      ))}
    </svg>
  )
}
