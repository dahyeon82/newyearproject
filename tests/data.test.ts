import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"
import { fallbackFortunes } from "../lib/data/fallback-fortunes.ts"
import { getFallbackFortune, getKeywords, getSong, getTheme, isSongNumber, parseSongNumber, pickByNumber } from "../lib/data/index.ts"
import { fillEmptyThemes, rowToSong } from "../lib/data/song-rows.ts"
import { songs } from "../lib/data/songs.ts"
import { powers, themes } from "../lib/data/themes.ts"
import { getPlayTime } from "../lib/play-time.ts"

const numbers = Array.from({ length: 50 }, (_, i) => i + 1)

test("주제 10개와 힘 5개가 있다", () => {
  assert.equal(new Set(themes.map((t) => t.keyword)).size, 10)
  assert.equal(new Set(powers).size, 5)
})

test("곡 번호는 1~50이고 겹치지 않는다", () => {
  assert.ok(songs.every((s) => isSongNumber(s.id)))
  assert.equal(new Set(songs.map((s) => s.id)).size, songs.length)
})

test("곡마다 빠진 항목이 없고 그림 파일이 있다", () => {
  for (const song of songs) {
    for (const key of ["artist", "title", "lyric", "reason"] as const) {
      assert.ok(song[key].trim(), `${song.id}번 ${key}`)
    }
    const lines = song.lyric.split("\n")
    assert.ok(lines.length <= 2 && lines.every((line) => line && line === line.trim()), `${song.id}번 가사 줄`)
    assert.doesNotThrow(() => getPlayTime(song.lyricStartSec), `${song.id}번 가사 시작 시간`)
    assert.equal(song.cover, `/covers/${String(song.id).padStart(2, "0")}.svg`)
    assert.ok(existsSync(new URL(`../public${song.cover}`, import.meta.url)), `${song.id}번 그림 파일`)
  }
})

test("대비용 글은 번호가 겹치지 않고 빠진 항목이 없다", () => {
  assert.ok(fallbackFortunes.every((f) => isSongNumber(f.id)))
  assert.equal(new Set(fallbackFortunes.map((f) => f.id)).size, fallbackFortunes.length)
  for (const f of fallbackFortunes) {
    assert.ok(f.future.trim() && f.love.trim() && f.money.trim(), `${f.id}번 대비용 글`)
  }
})

test("번호 1~50 모두 같은 주제의 곡과 글이 나온다", async () => {
  const theme = (n: number) => Math.floor((n - 1) / 5)
  for (const n of numbers) {
    assert.equal(theme(getSong(songs, n).id), theme(n))
    assert.equal(theme((await getFallbackFortune(n)).id), theme(n))
  }
})

test("빈 번호는 같은 주제에서 가장 작은 번호로 대신한다", () => {
  const items = [{ id: 9 }, { id: 7 }, { id: 11 }]
  assert.equal(pickByNumber(items, 9).id, 9)
  assert.equal(pickByNumber(items, 10).id, 7)
  assert.throws(() => pickByNumber(items, 1))
  for (const n of [0, 51, 1.5, NaN]) assert.throws(() => pickByNumber(items, n), RangeError)
})

test("주제와 키워드가 번호에 맞는다", () => {
  assert.equal(getTheme(10).oneLine, "좋아하는 일이 꽃을 피우는 해")
  assert.deepEqual(getKeywords(songs, 10), ["즐거움"])
  const full = numbers.map((id) => ({ ...songs[0], id }))
  assert.deepEqual(getKeywords(full, 10), ["즐거움", "소망"])
})

test("주소의 번호는 1~50만 받는다", () => {
  assert.equal(parseSongNumber("1"), 1)
  assert.equal(parseSongNumber("50"), 50)
  for (const s of ["0", "51", "abc", "", "1.5", "-1", " 10", "100", undefined, ["10", "11"]]) {
    assert.equal(parseSongNumber(s), null)
  }
})

const toRow = (song: (typeof songs)[number]) => ({
  id: song.id,
  artist: song.artist,
  title: song.title,
  lyric: song.lyric.replace("\n", " / "),
  lyric_start_sec: song.lyricStartSec,
  cover_svg: readFileSync(new URL(`../public${song.cover}`, import.meta.url), "utf8"),
  reason: song.reason,
})

test("DB의 한 줄을 곡으로 바꾼다", () => {
  for (const song of songs) {
    const { cover, ...rest } = rowToSong(toRow(song))
    assert.deepEqual({ ...rest, cover: song.cover }, song)
    assert.ok(cover.startsWith("data:image/svg+xml;base64,"))
  }
  const row = toRow(songs[0])
  assert.equal(rowToSong({ ...row, lyric: "한 줄\r\n두 줄" }).lyric, "한 줄\n두 줄")
  assert.equal(rowToSong({ ...row, lyric: "24/7 너만" }).lyric, "24/7 너만")
  assert.throws(() => rowToSong({ ...row, lyric: "가 / 나 / 다" }))
  assert.throws(() => rowToSong({ ...row, lyric_start_sec: 0 }))
})

test("곡이 하나도 없는 주제만 예비 곡으로 채운다", () => {
  const six = { ...songs[1], id: 6 }
  const filled = fillEmptyThemes([six], songs)
  assert.equal(getSong(filled, 7).id, 6)
  for (const n of numbers) assert.ok(getSong(filled, n))
  assert.deepEqual(fillEmptyThemes([], songs), songs)
})
