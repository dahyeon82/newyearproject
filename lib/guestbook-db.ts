import "server-only"
import { neon } from "@neondatabase/serverless"

export type GuestbookEntry = { id: string; message: string; writtenAt: Date }

const LIST_SIZE = 50
const MAX_PER_MINUTE = 30
const TIMEOUT_MS = 5000

// 부를 때 연결한다. 파일 맨 위에서 연결하면 DATABASE_URL이 없을 때 빌드가 멈춘다.
function connect() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL이 없습니다.")
  return neon(url, { fetchOptions: { signal: AbortSignal.timeout(TIMEOUT_MS) } })
}

export async function listEntries(): Promise<GuestbookEntry[]> {
  const sql = connect()
  const rows = await sql`SELECT id, message, created_at FROM guestbook ORDER BY id DESC LIMIT ${LIST_SIZE}`
  return rows.map((row) => ({ id: String(row.id), message: row.message, writtenAt: new Date(row.created_at) }))
}

/** 서비스 전체에서 최근 1분 동안 글이 너무 많으면 저장하지 않고 false를 돌려준다. */
export async function addEntry(message: string): Promise<boolean> {
  const sql = connect()
  const rows = await sql`
    INSERT INTO guestbook (message)
    SELECT ${message}::text
    WHERE (SELECT count(*) FROM guestbook WHERE created_at > now() - interval '1 minute') < ${MAX_PER_MINUTE}
    RETURNING id`
  return rows.length === 1
}
