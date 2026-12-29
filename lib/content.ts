import type { BirthErrorCode } from "./birth"
import type { SongContent } from "./data"

export const brand = {
  name: "새해 첫 곡",
  year: "2027",
}

export const inputCopy = {
  greeting: "첫 곡 골라줄게양. 생일 좀 알려줘양.",
  birthLabel: "생년월일 (양력)",
  birthHelp: "양력 8자리 숫자로 입력해주세요.",
  timeLabel: "태어난 시각",
  timeUnknown: "몰라요",
  timeHelp: "태어난 시각을 알면 사주 여덟 글자를 모두 보고 곡을 골라드려요.",
  submit: "내 첫 곡 보기",
  click: "(딸깍)",
  privacy: "생년월일은 저장하거나 보내지 않아요. 운세를 쓸 때 일간과 오행 같은 사주 정보 일부만 AI에 보내요. 만 18세 이상 이용",
}

export type SheepFace = { eyes: string; mouth: string }

export const defaultFace: SheepFace = { eyes: "o   o", mouth: "v" }
const surprised: SheepFace = { eyes: "O   O", mouth: "o" }
const flat: SheepFace = { eyes: "-   -", mouth: "_" }
const happy: SheepFace = { eyes: "^   ^", mouth: "v" }

export type SheepLine = { message: string; face: SheepFace }

/** 없는 날짜 문구에는 입력한 월일을 넣는다. value는 입력한 숫자 8자리다. */
export function birthError(code: BirthErrorCode, value: string): SheepLine {
  switch (code) {
    case "length":
      return { message: "숫자 8개를 모두 넣어줘양. 예: 19950315", face: flat }
    case "invalid": {
      const month = Number(value.slice(4, 6))
      const day = Number(value.slice(6, 8))
      return { message: `${month}월 ${day}일은 달력에 없는 날이양. 날짜를 다시 확인해줘양.`, face: surprised }
    }
    case "tooOld":
      return { message: "1900년생부터 볼 수 있양. 연도를 확인해줘양.", face: flat }
    case "future":
      return { message: "혹시 미래에서 왔양? 오늘까지의 날짜만 넣을 수 있양.", face: surprised }
  }
}

export const timeError: SheepLine = { message: "시각을 고르거나 '몰라요'를 눌러줘양.", face: defaultFace }

export const unknownTimeCheer: SheepLine = { message: "몰라도 괜찮양. 그래도 딱 한 곡 나와양.", face: happy }

export const countingCopy = {
  sheep: ["@(o.o)@", "@(o.o)@", "@(-.-)@ zZ"],
  counts: ["양 한 마리...", "양 두 마리...", "양 세..."],
  status: ["태어난 날 확인하는 중", "사주 글자 세는 중", "딱 한 곡 고르는 중"],
  totalMs: 1500,
  stepMs: 500,
}

export const resultCopy = {
  found: { sheep: "@(^.^)@", text: "찾았양. 올해는 이 곡이양." },
  coverLabel: "앨범 표지",
  lyricLabel: "자정에 들릴 가사",
  playLabel: "재생 시작 시각",
  playGuide: "평소 쓰는 음악 앱에서 앨범 음원을 이 시각에 재생하세요.",
  lyricGuide: (lyricAt: string) => `${lyricAt}에 나오는 가사가 자정에 들려요.`,
  fortuneButton: "2027년 운세 자세히 보기",
  shareButton: "공유하기",
  manualCopyGuide: "아래 문구를 길게 눌러 복사해주세요.",
  toastSheep: "@(^.^)@",
  toast: "복사했양. 붙여넣기만 하면 돼양.",
}

export const friendCopy = {
  banner: "친구의 새해 첫 곡이에요",
  sheep: "@(o.o)@",
  text: "친구는 벌써 골랐양. 넌?",
  button: "나도 내 첫 곡 보기",
}

export const shareText = (serviceUrl: string, { number, song, theme }: SongContent) =>
  [
    "@(^.^)@ 난 새해 첫 곡으로?",
    `${song.artist} '${song.title}' 듣는 선택을 해버려`,
    "",
    `올해 한 줄 운세: ${theme.oneLine}`,
    `너의 첫 곡도 확인해봐 -> ${serviceUrl}?s=${number}`,
  ].join("\n")

export const fortuneCopy = {
  title: "2027년 운세 영수증",
  issuer: "발행: 첫곡양",
  sections: [
    {
      label: "[미래]",
      text: "좋아서 하던 일이 조용히 자리를 잡아가요. 서두르지 않아도 괜찮아요. 바라던 일 하나는 종이에 적어두세요.",
    },
    { label: "[연애]", text: "편하게 웃게 되는 사람이 곁에 머물러요. 마음이 가면 먼저 안부를 물어도 좋아요." },
    { label: "[금전]", text: "즐겁게 한 일이 작은 보람으로 돌아와요. 애쓴 나를 먼저 칭찬해주세요." },
  ],
  aiNote: "AI가 쓴 운세예요",
  reasonLabel: "이 노래가 첫 곡인 이유",
  sajuLabel: "내 사주",
  elements: [
    { name: "목", emoji: "🌳" },
    { name: "화", emoji: "🔥" },
    { name: "토", emoji: "⛰️" },
    { name: "금", emoji: "🪙" },
    { name: "수", emoji: "💧" },
  ],
  totals: [
    { label: "합계", value: "2027년 1개" },
    { label: "결제 수단", value: "새해 의지" },
    { label: "교환·환불", value: "똑같이 넣으면 똑같양" },
  ],
  barcode: "|| ||| | |||| || | ||| || |||| | |||",
  back: "내 첫 곡으로 돌아가기",
  disclaimer: "운세는 새해를 즐겁게 여는 재미로 봐주세요.",
}

export const metaCopy = {
  title: "새해 첫 곡 2027",
  description: "생일을 넣으면 2027년 새해 첫 곡과 12월 31일 밤 재생 시각, 신년운세를 알려줘요.",
}
