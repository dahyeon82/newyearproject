// 막대 굵기. 사이 간격은 1과 2를 번갈아 쓴다.
const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 4, 2, 2, 1, 3, 1, 1, 2, 4, 1, 2, 3, 1, 1, 2, 1, 4, 2, 1, 3, 1, 2, 1]
const gapAfter = (i: number) => (i % 2 === 0 ? 1 : 2)

const starts = BARS.map((_, i) => BARS.slice(0, i).reduce((x, width, k) => x + width + gapAfter(k), 0))
const TOTAL = starts[BARS.length - 1] + BARS[BARS.length - 1]

export function Barcode() {
  return (
    <svg
      viewBox={`0 0 ${TOTAL} 1`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="block h-12 w-full fill-primary-foreground"
    >
      {BARS.map((width, i) => (
        <rect key={i} x={starts[i]} width={width} height="1" />
      ))}
    </svg>
  )
}
