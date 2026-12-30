import type { SVGProps } from "react"

const COLORS: Record<string, string> = { "#": "currentColor", W: "#FFFFFF", Y: "#FFE16B" }

/** 글자 하나를 네모 점 하나로 그린다. 빈칸과 .은 비워 둔다. */
export function Pixels({ rows, x = 0, y = 0 }: { rows: string[]; x?: number; y?: number }) {
  return rows.flatMap((row, r) =>
    [...row].map((c, i) =>
      COLORS[c] ? <rect key={`${r}-${i}`} x={x + i} y={y + r} width="1" height="1" fill={COLORS[c]} /> : null,
    ),
  )
}

export function PixelSvg({ width, height, ...props }: { width: number; height: number } & SVGProps<SVGSVGElement>) {
  return <svg {...props} width={undefined} height={undefined} viewBox={`0 0 ${width} ${height}`} shapeRendering="crispEdges" />
}
