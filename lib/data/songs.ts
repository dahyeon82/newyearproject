import type { Song } from "./types"

const sample = (id: number): Song => ({
  id,
  artist: "(가수)",
  title: `(제목 ${id})`,
  lyric: "(가사 한 소절)",
  lyricStartSec: 73,
  cover: null,
  reason: "(추천 이유)",
  sample: true,
})

// 실제 곡을 받으면 sample(번호)을 아래 모양으로 바꾼다.
// { id: 10, artist: "", title: "", lyric: "", lyricStartSec: 73, cover: "/covers/10.webp", reason: "" },
export const songs: Song[] = [
  sample(5),
  sample(10),
  sample(11),
  sample(16),
  sample(22),
  sample(27),
  sample(35),
  sample(40),
  sample(44),
  sample(49),
]
