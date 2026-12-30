import { PixelSvg, Pixels } from "./PixelArt"

const GLYPHS: Record<string, string[]> = {
  "0": ["#####", "#   #", "#   #", "#   #", "#####"],
  "1": [" # ", "## ", " # ", " # ", "###"],
  "2": ["#####", "    #", "#####", "#    ", "#####"],
  "3": ["#####", "    #", "#####", "    #", "#####"],
  "4": ["#   #", "#   #", "#####", "    #", "    #"],
  "5": ["#####", "#    ", "#####", "    #", "#####"],
  "6": ["#####", "#    ", "#####", "#   #", "#####"],
  "7": ["#####", "    #", "    #", "    #", "    #"],
  "8": ["#####", "#   #", "#####", "#   #", "#####"],
  "9": ["#####", "#   #", "#####", "    #", "#####"],
  ":": ["   ", " # ", "   ", " # ", "   "],
};
const PAD = 2

/** 노란 네모 점 전광판. 가사보다 눈에 덜 띄게 너비의 78%만 쓴다. */
export function AsciiTime({ time, label }: { time: string; label: string }) {
  const rows = [0, 1, 2, 3, 4].map((r) => [...time].map((c) => GLYPHS[c][r]).join(" "))
  const width = rows[0].length + PAD * 2
  const height = rows.length + PAD * 2
  return (
    <PixelSvg width={width} height={height} role="img" aria-label={label} className="my-1 block w-[78%] text-primary">
      <rect width={width} height={height} fill="#5C0813" />
      <Pixels rows={rows} x={PAD} y={PAD} />
    </PixelSvg>
  )
}
