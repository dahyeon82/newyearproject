import type { BirthErrorCode } from "./birth"
import type { SongContent } from "./data"
import type { MessageErrorCode } from "./guestbook"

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

/** 결과와 운세 화면에서 첫 화면으로 가는 버튼 */
export const homeButton = "처음으로"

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
  counts: ["양 한 마리...", "양 두 마리...", "양 세..."],
  status: ["태어난 날 확인하는 중", "사주 글자 세는 중", "딱 한 곡 고르는 중"],
  totalMs: 1500,
  stepMs: 500,
}

export const resultCopy = {
  found: { expression: "smile", text: "찾았양. 올해는 이 곡이양." } as const,
  lyricLabel: "자정에 들릴 가사",
  playLabel: "재생 시작 시각",
  playGuide: "평소 쓰는 음악 앱에서 앨범 음원을 이 시각에 재생하세요.",
  lyricGuide: (lyricAt: string) => `${lyricAt}에 나오는 가사가 자정에 들려요.`,
  fortuneButton: "2027년 운세 자세히 보기",
  shareButton: "공유하기",
  manualCopyGuide: "아래 문구를 길게 눌러 복사해주세요.",
  toastExpression: "smile" as const,
  toast: "복사했양. 붙여넣기만 하면 돼양.",
}

export const friendCopy = {
  banner: "친구의 새해 첫 곡이에요",
  expression: "default" as const,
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
    { key: "future", label: "[미래]" },
    { key: "love", label: "[연애]" },
    { key: "money", label: "[금전]" },
  ] as const,
  waiting: "양이 받아 적는 중이양",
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
  back: "내 첫 곡으로 돌아가기",
  disclaimer: "운세는 새해를 즐겁게 여는 재미로 봐주세요.",
}

export const guestbookCopy = {
  link: "방명록",
  pageTitle: "방명록 | 새해 첫 곡",
  title: "방명록",
  label: "새해 인사 남기기",
  placeholder: "새해에 하고 싶은 말을 적어주세요.",
  notice: "누구나 볼 수 있어요. 이름, 연락처 같은 개인정보는 적지 마세요.",
  submit: "남기기",
  pending: "남기는 중",
  done: "잘 남겼양. 고맙양.",
  listLabel: "최근 글",
  loading: "글을 불러오는 중이양",
  empty: "아직 글이 없양. 첫 글을 남겨줘양.",
  listFailed: "글을 불러오지 못했양. 잠시 뒤에 다시 와줘양.",
}

export const guestbookErrors: Record<MessageErrorCode | "tooSoon" | "busy" | "failed", string> = {
  empty: "하고 싶은 말을 적어줘양.",
  tooLong: "200자까지만 쓸 수 있양. 조금만 줄여줘양.",
  link: "인터넷 주소는 남길 수 없양. 주소를 빼줘양.",
  tooSoon: "방금 남겼양. 30초 뒤에 다시 써줘양.",
  busy: "지금 글이 너무 많이 들어오고 있양. 1분 뒤에 다시 눌러줘양.",
  failed: "글을 남기지 못했양. 잠시 뒤에 다시 눌러줘양.",
}

export const metaCopy = {
  title: "새해 첫 곡, 양이 골라줌",
  description: "생일 넣으면 딱 한 곡 나와요",
}
