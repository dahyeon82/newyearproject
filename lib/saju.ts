// 만세력, 오행, 곡 번호 계산. 휴대폰 시간대에 영향받지 않도록 UTC 함수만 쓴다.

export type BirthDate = { year: number; month: number; day: number }
export type BirthTime = { hour: number; minute: number }
/** 목, 화, 토, 금, 수 순서의 개수 */
export type ElementCounts = [number, number, number, number, number]

export type Saju = {
  /** 1~50. No.와 ?s=에 쓰는 원래 번호 */
  number: number
  /** 연, 월, 일, 시 순서. 시각을 모르면 3개 */
  pillars: string[]
  elements: ElementCounts
  /** 일간 순서. 갑 0 ~ 계 9 */
  dayStem: number
  /** 힘 키워드 순서. 목(시작) 0 ~ 수(소망) 4 */
  power: number
}

type Pillar = { stem: number; branch: number }

const STEMS = "갑을병정무기경신임계"
const BRANCHES = "자축인묘진사오미신유술해"
// 자(수) 축(토) 인(목) 묘(목) 진(토) 사(화) 오(화) 미(토) 신(금) 유(금) 술(토) 해(수)
const BRANCH_ELEMENTS = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]

const KST_OFFSET_MS = 9 * 60 * 60 * 1000
const DAY_MS = 86_400_000
const J2000_MS = Date.UTC(2000, 0, 1, 12)

const mod = (n: number, m: number) => ((n % m) + m) % m

/** 태양의 겉보기 황경(도). Meeus의 간단한 식이라 절기 시각이 십여 분 다를 수 있다. */
function solarLongitude(utcMs: number): number {
  const rad = Math.PI / 180
  const t = (utcMs - J2000_MS) / DAY_MS / 36525
  const meanLongitude = 280.46646 + 36000.76983 * t + 0.0003032 * t * t
  const anomaly = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * rad
  const center =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(anomaly) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * anomaly) +
    0.000289 * Math.sin(3 * anomaly)
  const node = (125.04 - 1934.136 * t) * rad
  return mod(meanLongitude + center - 0.00569 - 0.00478 * Math.sin(node), 360)
}

function getPillars({ year, month, day }: BirthDate, time: BirthTime | null): Pillar[] {
  // 시각을 모르면 정오를 기준으로 절기를 본다.
  const { hour, minute } = time ?? { hour: 12, minute: 0 }
  const longitude = solarLongitude(Date.UTC(year, month - 1, day, hour, minute) - KST_OFFSET_MS)

  // 해는 입춘(황경 315도)에 바뀐다.
  const beforeIpchun = month <= 2 && longitude < 315
  const yearIndex = mod((beforeIpchun ? year - 1 : year) - 4, 60)
  const yearPillar = { stem: yearIndex % 10, branch: yearIndex % 12 }

  // 달은 입춘부터 30도마다 바뀐다. 첫 달이 인월이다.
  const monthOrder = Math.floor(mod(longitude - 315, 360) / 30)
  const monthPillar = {
    stem: (yearPillar.stem * 2 + 2 + monthOrder) % 10,
    branch: (monthOrder + 2) % 12,
  }

  // 2000년 1월 1일은 무오일(54)이다.
  const daysFrom2000 = (Date.UTC(year, month - 1, day) - Date.UTC(2000, 0, 1)) / DAY_MS
  const dayIndex = mod(daysFrom2000 + 54, 60)
  const dayPillar = { stem: dayIndex % 10, branch: dayIndex % 12 }

  if (!time) return [yearPillar, monthPillar, dayPillar]

  // 밤 11시 이후에는 날짜 글자는 그대로 두고, 시각의 첫 글자만 다음 날 일간으로 구한다.
  const hourBranch = Math.floor((hour + 1) / 2) % 12
  const baseStem = hour === 23 ? dayPillar.stem + 1 : dayPillar.stem
  const hourPillar = { stem: (baseStem * 2 + hourBranch) % 10, branch: hourBranch }
  return [yearPillar, monthPillar, dayPillar, hourPillar]
}

function countElements(pillars: Pillar[]): ElementCounts {
  const counts: ElementCounts = [0, 0, 0, 0, 0]
  for (const { stem, branch } of pillars) {
    counts[Math.floor(stem / 2)]++
    counts[BRANCH_ELEMENTS[branch]]++
  }
  return counts
}

export function pickPower(elements: ElementCounts, dayStem: number): number {
  const self = Math.floor(dayStem / 2)
  const least = Math.min(...elements)
  // 일간을 낳는 → 같은 → 일간이 낳는 → 일간이 다스리는 → 일간을 다스리는 오행
  const priority = [4, 0, 1, 2, 3].map((step) => (self + step) % 5)
  return priority.find((element) => elements[element] === least)!
}

/** 이미 검사한 날짜를 받는다. 시각을 모르면 time에 null을 넣는다. */
export function calculateSaju(birth: BirthDate, time: BirthTime | null): Saju {
  const pillars = getPillars(birth, time)
  const elements = countElements(pillars)
  const dayStem = pillars[2].stem
  const power = pickPower(elements, dayStem)
  return {
    number: dayStem * 5 + power + 1,
    pillars: pillars.map(({ stem, branch }) => STEMS[stem] + BRANCHES[branch]),
    elements,
    dayStem,
    power,
  }
}
