// 공개 전에 샘플 곡과 샘플 글이 남아 있는지 확인한다.
import { fallbackFortunes } from "../lib/data/fallback-fortunes.ts"
import { songs } from "../lib/data/songs.ts"

const sampleIds = (items: { id: number; sample?: true }[]) =>
  items.filter((item) => item.sample).map((item) => item.id)

const left = {
  "샘플 곡": sampleIds(songs),
  "표지 없는 곡": songs.filter((song) => !song.sample && song.cover === null).map((song) => song.id),
  "샘플 대비용 글": sampleIds(fallbackFortunes),
  "검수하지 않은 대비용 글": fallbackFortunes.filter((f) => f.unreviewed).map((f) => f.id),
}
for (const [name, ids] of Object.entries(left)) {
  console.log(ids.length ? `[남음] ${name}: ${ids.join(", ")}번` : `[통과] ${name} 없음`)
}
console.log(`곡 ${songs.length}/50, 대비용 글 ${fallbackFortunes.length}/50`)
if (Object.values(left).some((ids) => ids.length)) process.exitCode = 1
