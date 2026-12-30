import { getPlayTime } from "../play-time.ts"
import type { Song } from "./types"

/** songs 표의 한 줄. 가사의 줄바꿈은 콘솔에서 쓰기 쉽게 " / "로 적는다. */
export type SongRow = {
  id: number
  artist: string
  title: string
  lyric: string
  lyric_start_sec: number
  cover_svg: string
  reason: string
}

const svgToSrc = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg.trim(), "utf8").toString("base64")}`

/** 쓸 수 없는 줄이면 오류를 낸다. 표의 제약이 먼저 막지만 화면이 깨지지 않게 한 번 더 본다. */
export function rowToSong(row: SongRow): Song {
  const lyric = row.lyric.trim().replace(/\s*(?:\r?\n|\s\/\s)\s*/g, "\n")
  if (lyric.split("\n").length > 2) throw new RangeError(`${row.id}번 가사가 두 줄을 넘습니다.`)
  getPlayTime(row.lyric_start_sec)
  return {
    id: row.id,
    artist: row.artist.trim(),
    title: row.title.trim(),
    lyric,
    lyricStartSec: row.lyric_start_sec,
    cover: svgToSrc(row.cover_svg),
    reason: row.reason.trim(),
  }
}

/** 주제에 DB 곡이 하나도 없으면 그 주제만 예비 곡으로 채운다. 어떤 번호든 곡이 나와야 한다. */
export function fillEmptyThemes(songs: Song[], backup: Song[]): Song[] {
  const theme = (song: Song) => Math.floor((song.id - 1) / 5)
  const filled = new Set(songs.map(theme))
  return [...songs, ...backup.filter((song) => !filled.has(theme(song)))].sort((a, b) => a.id - b.id)
}
