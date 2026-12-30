// 곡 표를 만들고 예비 곡을 넣은 뒤 지금 상태를 보여준다. 이미 있는 곡은 고치지 않는다. 실행: npm run db:songs
import { readFileSync } from "node:fs"
import { neon } from "@neondatabase/serverless"
import { songs } from "../lib/data/songs.ts"

async function main() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL이 없습니다. vercel env pull을 먼저 실행하세요.")
  const sql = neon(url)

  await sql`
    CREATE TABLE IF NOT EXISTS songs (
      id              integer PRIMARY KEY CHECK (id BETWEEN 1 AND 50),
      artist          text NOT NULL CHECK (btrim(artist) <> ''),
      title           text NOT NULL CHECK (btrim(title) <> ''),
      lyric           text NOT NULL CHECK (btrim(lyric) <> ''),
      lyric_start_sec integer NOT NULL CHECK (lyric_start_sec BETWEEN 1 AND 3600),
      reason          text NOT NULL CHECK (btrim(reason) <> ''),
      cover_svg       text CHECK (cover_svg ~ '^[[:space:]]*<svg[^>]*xmlns=' AND length(cover_svg) <= 20000),
      published       boolean NOT NULL DEFAULT false,
      CONSTRAINT lyric_max_two_lines CHECK (cardinality(regexp_split_to_array(btrim(lyric), '[[:cntrl:]]+|[[:space:]]/[[:space:]]')) <= 2),
      CONSTRAINT published_needs_cover CHECK (NOT published OR cover_svg IS NOT NULL)
    )`

  for (const song of songs) {
    const svg = readFileSync(new URL(`../public${song.cover}`, import.meta.url), "utf8").trim()
    await sql`
      INSERT INTO songs (id, artist, title, lyric, lyric_start_sec, reason, cover_svg, published)
      VALUES (${song.id}, ${song.artist}, ${song.title}, ${song.lyric.replace("\n", " / ")},
              ${song.lyricStartSec}, ${song.reason}, ${svg}, true)
      ON CONFLICT (id) DO NOTHING`
  }

  const rows = await sql`SELECT id, artist, title, lyric_start_sec, published FROM songs ORDER BY id`
  for (const row of rows) {
    console.log(`${row.published ? "[공개]" : "[대기]"} ${row.id}번 ${row.artist} - ${row.title} (${row.lyric_start_sec}초)`)
  }
  console.log(`공개 ${rows.filter((row) => row.published).length}곡 / 50`)
}

void main()
