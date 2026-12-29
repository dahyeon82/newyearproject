// 화면이 데이터를 읽는 유일한 통로. DB를 붙일 때는 이 파일만 바꾼다. (DA-1~DA-3)
import { fallbackFortunes } from "./fallback-fortunes.ts"
import { songs } from "./songs.ts"
import { powers, themes } from "./themes.ts"
import type { Fortune, Song, Theme } from "./types"

export type { Fortune, Song, Theme } from "./types"

export const isSongNumber = (n: number) => Number.isInteger(n) && n >= 1 && n <= 50

/** 주소의 ?s= 값을 읽는다. 1~50이 아니면 null이다. (FR-1) */
export function parseSongNumber(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d{1,2}$/.test(value)) return null
  const number = Number(value)
  return isSongNumber(number) ? number : null
}

const themeIndex = (id: number) => Math.floor((id - 1) / 5)

/** 번호가 비어 있으면 주제가 같은 5칸 중 번호가 가장 작은 것을 고른다. */
export function pickByNumber<T extends { id: number }>(items: T[], number: number): T {
  if (!isSongNumber(number)) throw new RangeError(`번호는 1~50이어야 합니다: ${number}`)
  const sameTheme = items
    .filter((item) => themeIndex(item.id) === themeIndex(number))
    .sort((a, b) => a.id - b.id)
  const picked = sameTheme.find((item) => item.id === number) ?? sameTheme[0]
  if (!picked) throw new Error(`${number}번과 주제가 같은 자료가 없습니다.`)
  return picked
}

export async function getSong(number: number): Promise<Song> {
  return pickByNumber(songs, number)
}

export async function getFallbackFortune(number: number): Promise<Fortune> {
  return pickByNumber(fallbackFortunes, number)
}

export async function getTheme(number: number): Promise<Theme> {
  if (!isSongNumber(number)) throw new RangeError(`번호는 1~50이어야 합니다: ${number}`)
  return themes[themeIndex(number)]
}

/** 50곡이 다 차기 전에는 모든 결과에서 주제 키워드만 돌려준다. (SO-6) */
export async function getKeywords(number: number): Promise<string[]> {
  const { keyword } = await getTheme(number)
  return songs.length === 50 ? [keyword, powers[(number - 1) % 5]] : [keyword]
}

/** 화면 2와 공유에 쓰는 자료. number는 대신 나온 곡의 번호가 아니라 계산한 원래 번호다. */
export type SongContent = { number: number; song: Song; theme: Theme; keywords: string[] }

export async function getSongContent(number: number): Promise<SongContent> {
  const [song, theme, keywords] = await Promise.all([getSong(number), getTheme(number), getKeywords(number)])
  return { number, song, theme, keywords }
}
