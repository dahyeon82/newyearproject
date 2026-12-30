import "server-only"
import { neon } from "@neondatabase/serverless"
import { unstable_cache } from "next/cache"
import { fillEmptyThemes, rowToSong, type SongRow } from "./song-rows"
import { songs as backupSongs } from "./songs"
import type { Song } from "./types"

const TIMEOUT_MS = 3000
// 콘솔에서 고친 곡이 보이기까지 걸리는 시간이다. 더 줄이면 Neon이 쉬지 못해 무료 사용량을 빨리 쓴다.
const REVALIDATE_SECONDS = 600

async function readSongs(): Promise<Song[]> {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL이 없습니다.")
  const sql = neon(url, { fetchOptions: { signal: AbortSignal.timeout(TIMEOUT_MS) } })
  const rows = await sql`
    SELECT id, artist, title, lyric, lyric_start_sec, cover_svg, reason
    FROM songs WHERE published ORDER BY id`
  return rows.flatMap((row) => {
    try {
      return [rowToSong(row as SongRow)]
    } catch (error) {
      console.error(`${row.id}번 곡을 건너뜀`, error)
      return []
    }
  })
}

// 읽기에 실패하면 오류를 그대로 던져서 실패한 결과가 캐시에 남지 않게 한다.
const readCachedSongs = unstable_cache(readSongs, ["songs-v1"], { revalidate: REVALIDATE_SECONDS, tags: ["songs"] })

/** 공개한 곡. DB에서 읽지 못하면 코드에 둔 예비 곡을 쓴다. */
export async function listSongs(): Promise<Song[]> {
  try {
    return fillEmptyThemes(await readCachedSongs(), backupSongs)
  } catch (error) {
    console.error("곡을 DB에서 읽지 못해 예비 곡을 씀", error)
    return backupSongs
  }
}
