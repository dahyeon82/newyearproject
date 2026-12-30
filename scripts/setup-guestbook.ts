// 방명록 표를 만든다. 이미 있으면 그대로 둔다. 실행: npm run db:setup
import { neon } from "@neondatabase/serverless"

async function main() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL이 없습니다. vercel env pull을 먼저 실행하세요.")

  const sql = neon(url)
  await sql`
    CREATE TABLE IF NOT EXISTS guestbook (
      id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      message    text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 200),
      created_at timestamptz NOT NULL DEFAULT now()
    )`
  const [{ count }] = await sql`SELECT count(*) FROM guestbook`
  console.log(`방명록 표 준비 완료. 글 ${count}개`)
}

void main()
