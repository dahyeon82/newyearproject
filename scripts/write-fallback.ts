// 대비용 글을 Gemini로 쓴다. 이미 쓴 번호는 건너뛰고, 검수 전인데 검사에 걸리는 글은 다시 쓴다. (AI-5)
//   npm run write:fallback          주제마다 1개씩 10개
//   npm run write:fallback -- --all 50개 모두
// 쓴 글에는 unreviewed: true가 붙는다. 사람이 읽고 괜찮으면 그 줄을 지운다.
import { writeFileSync } from "node:fs"
import { setTimeout as sleep } from "node:timers/promises"
import { fallbackFortunes } from "../lib/data/fallback-fortunes.ts"
import type { Fortune } from "../lib/data/types.ts"
import { checkFortune, writeFortune } from "../lib/fortune.ts"

const FILE = new URL("../lib/data/fallback-fortunes.ts", import.meta.url)
const GAP_MS = 4500 // 무료 한도(분당 요청 수)를 넘지 않게 요청 시작 간격을 둔다.
const TRIES = 3

const apiKey = process.env.GEMINI_API_KEY
if (!apiKey) {
  console.error(".env.local에 GEMINI_API_KEY=키 형식으로 넣어주세요.")
  process.exit(1)
}

const byId = new Map<number, Fortune>(fallbackFortunes.map((f) => [f.id, f]))

function save() {
  const items = [...byId.values()].sort((a, b) => a.id - b.id)
  const body = items
    .map((item) => {
      const lines = Object.entries(item).map(([key, value]) => `    ${key}: ${JSON.stringify(value)},`)
      return `  {\n${lines.join("\n")}\n  },`
    })
    .join("\n")
  writeFileSync(
    FILE,
    `import type { Fortune } from "./types"\n\n` +
      `// npm run write:fallback이 Gemini로 쓴다. 사람이 읽고 괜찮으면 unreviewed 줄을 지운다. (AI-5)\n` +
      `export const fallbackFortunes: Fortune[] = [\n${body}\n]\n`,
  )
}

let nextStart = 0
async function waitTurn() {
  const start = Math.max(Date.now(), nextStart)
  nextStart = start + GAP_MS
  await sleep(start - Date.now())
}

async function writeOne(id: number, apiKey: string): Promise<boolean> {
  for (let i = 0; i < TRIES; i++) {
    await waitTurn()
    const outcome = await writeFortune(id, null, { apiKey, timeoutMs: 30_000 })
    console.log(`${id}번 ${outcome.fortune ? "완료" : `실패: ${outcome.reason}`}`)
    if (outcome.fortune) {
      byId.set(id, { id, ...outcome.fortune, unreviewed: true })
      save() // 중간에 멈춰도 쓴 글은 남는다.
      return true
    }
  }
  return false
}

const isDone = (f: Fortune | undefined) => f && !f.sample && (!f.unreviewed || checkFortune(f) !== null)

async function main(apiKey: string) {
  const step = process.argv.includes("--all") ? 1 : 5
  const ids = Array.from({ length: 50 / step }, (_, i) => i * step + 1).filter((id) => !isDone(byId.get(id)))
  const results = await Promise.all(ids.map((id) => writeOne(id, apiKey)))
  const failed = ids.filter((_, i) => !results[i])
  if (failed.length) {
    console.error(`못 쓴 번호: ${failed.join(", ")}. 다시 실행하면 이 번호만 씁니다.`)
    process.exitCode = 1
  }
}

void main(apiKey)
