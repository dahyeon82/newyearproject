export type PlayTime = {
  /** 전광판용. 예: 11:58:47 */
  clock: string
  /** 화면 읽기용. 예: 밤 11시 58분 47초 */
  spoken: string
  /** 보통 글자용. 예: 12월 31일 밤 11시 58분 47초 */
  text: string
  /** 가사가 나오는 위치. 예: 1분 13초 */
  lyricAt: string
}

/** 2027년 1월 1일 0시에서 가사 시작 시간(초)을 뺀 재생 시작 시각 */
export function getPlayTime(lyricStartSec: number): PlayTime {
  // 1시간을 넘으면 '밤 11시'가 아니게 된다. 0초면 12월 31일이 아니다.
  if (!Number.isInteger(lyricStartSec) || lyricStartSec < 1 || lyricStartSec > 3600) {
    throw new RangeError(`가사 시작 시간은 1~3600초의 정수여야 합니다: ${lyricStartSec}`)
  }
  const left = 3600 - lyricStartSec
  const minute = Math.floor(left / 60)
  const second = left % 60
  const pad = (n: number) => String(n).padStart(2, "0")
  const spoken = `밤 11시 ${minute}분 ${second}초`
  return {
    clock: `11:${pad(minute)}:${pad(second)}`,
    spoken,
    text: `12월 31일 ${spoken}`,
    lyricAt: `${Math.floor(lyricStartSec / 60)}분 ${lyricStartSec % 60}초`,
  }
}
