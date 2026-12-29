import type { Fortune } from "./types"

const sample = (id: number): Fortune => ({
  id,
  future: "(미래 운세)",
  love: "(연애 운세)",
  money: "(금전 운세)",
  sample: true,
})

// Gemini로 쓰고 사람이 검수한 글로 바꾼다. (AI-5)
export const fallbackFortunes: Fortune[] = [
  sample(1),
  sample(6),
  sample(11),
  sample(16),
  sample(21),
  sample(26),
  sample(31),
  sample(36),
  sample(41),
  sample(46),
]
