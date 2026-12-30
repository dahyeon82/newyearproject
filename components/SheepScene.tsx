import { AsciiSheep, type SheepExpression } from "./AsciiSheep"
import { PixelSvg, Pixels } from "./PixelArt"

const WIDTH = 82
const HEIGHT = 58

const MOON = ["..YYY.", ".YYY..", "YYY...", "YYY...", ".YYY..", "..YYY."]
const FENCE = [
  ".WW....WW....WW.",
  "WWWW..WWWW..WWWW",
  "WWWW..WWWW..WWWW",
  "WWWWWWWWWWWWWWWW",
  "WWWW..WWWW..WWWW",
  "WWWW..WWWW..WWWW",
  "WWWWWWWWWWWWWWWW",
  "WWWW..WWWW..WWWW",
  "WWWW..WWWW..WWWW",
]
const SLEEP = ["WWWW.....", "..W......", ".W...WWW.", "WWWW..W..", ".....WWW."]
const STARS = [[8, 6], [24, 12], [44, 4], [60, 14], [14, 22]]

// 울타리를 넘은 양, 넘는 양, 잠든 양. 점 크기가 같도록 위치와 너비를 장면의 칸 수로 잡는다.
const SHEEP: { x: number; y: number; expression: SheepExpression; motion: string }[] = [
  { x: 60, y: 40, expression: "default", motion: "animate-sheep-over" },
  { x: 30, y: 25, expression: "default", motion: "animate-sheep-jump" },
  { x: 0, y: 40, expression: "blank", motion: "animate-sheep-walk" },
]

export function SheepScene() {
  return (
    <div aria-hidden="true" className="relative w-full" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
      <PixelSvg width={WIDTH} height={HEIGHT} className="absolute inset-0 size-full">
        {STARS.map(([x, y]) => (
          <Pixels key={x} rows={["Y"]} x={x} y={y} />
        ))}
        <Pixels rows={MOON} x={72} y={2} />
        <Pixels rows={FENCE} x={33} y={48} />
      </PixelSvg>
      {SHEEP.map(({ x, y, expression, motion }) => (
        <div
          key={x}
          className={`absolute ${motion}`}
          style={{ left: `${(x / WIDTH) * 100}%`, top: `${(y / HEIGHT) * 100}%`, width: `${(22 / WIDTH) * 100}%` }}
        >
          <AsciiSheep expression={expression} className="block h-auto w-full" />
        </div>
      ))}
      <PixelSvg
        width={WIDTH}
        height={HEIGHT}
        className="animate-fade-in absolute inset-0 size-full"
        style={{ animationDelay: "1.1s" }}
      >
        <Pixels rows={SLEEP} x={16} y={34} />
      </PixelSvg>
    </div>
  )
}
