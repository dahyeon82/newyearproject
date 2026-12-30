export type Theme = { keyword: string; oneLine: string }

export type Song = {
  /** 1~50. 공유 주소에 쓰므로 바꾸지 않는다. */
  id: number
  artist: string
  title: string
  /** 자정에 들릴 한 소절 */
  lyric: string
  /** 앨범 음원에서 잰 가사 시작 시간(초) */
  lyricStartSec: number
  /** 예: /covers/10.webp. 아직 받지 못했으면 null. 공개 전에 모두 있어야 한다. */
  cover: string | null
  /** 이 노래가 첫 곡인 이유. 1~2문장, 편지 말투 */
  reason: string
  /** 개발용 자리표시. 공개 전에 모두 없어야 한다. */
  sample?: true
}

export type Fortune = {
  id: number
  future: string
  love: string
  money: string
  sample?: true
  /** Gemini가 썼고 아직 사람이 읽지 않은 글. 공개 전에 모두 없어야 한다. */
  unreviewed?: true
}
