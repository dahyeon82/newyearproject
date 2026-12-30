export type Theme = { keyword: string; oneLine: string }

export type Song = {
  /** 1~50. 공유 주소에 쓰므로 바꾸지 않는다. */
  id: number
  artist: string
  title: string
  /** 자정에 들릴 한 소절. 뜻이 나뉘는 곳에 \n을 넣어 최대 두 줄로 쓴다. */
  lyric: string
  /** 앨범 음원에서 잰 가사 시작 시간(초) */
  lyricStartSec: number
  /** 앨범 표지 대신 쓰는 직접 그린 그림. 예: /covers/07.svg */
  cover: string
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
