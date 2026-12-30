export const MAX_MESSAGE_LENGTH = 200

export type MessageErrorCode = "empty" | "tooLong" | "link"
export type MessageCheck = { ok: true; message: string } | { ok: false; error: MessageErrorCode }

const LINK = /https?:\/\/|www\.|[a-z0-9-]+\.(?:com|net|org|kr|io|me|ly|gg|co|shop|xyz|site|info|biz|link|app|dev|top|store|online)(?![a-z0-9])/i

/** 이모지를 한 글자로 센다. DB의 char_length와 같은 방식이다. */
export const messageLength = (message: string) => Array.from(message).length

/** 줄바꿈을 맞추고, 보이지 않는 제어 문자와 지나치게 긴 빈 줄을 없앤다. */
export const cleanMessage = (value: string) =>
  value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ")
    .replace(/\p{Cs}/gu, "")
    .replace(/\n\s*\n\s*\n/g, "\n\n")
    .trim()

/** 브라우저와 서버가 같은 검사를 쓴다. 서버는 어떤 값이 와도 다시 검사한다. */
export function checkMessage(value: unknown): MessageCheck {
  if (typeof value !== "string") return { ok: false, error: "empty" }
  const message = cleanMessage(value)
  // 폭이 없는 글자나 한글 채움 문자만 있으면 빈 글로 본다.
  if (message.replace(/[\s\p{Cf}\p{Mn}\u115f\u1160\u3164\uffa0]/gu, "") === "") return { ok: false, error: "empty" }
  if (messageLength(message) > MAX_MESSAGE_LENGTH) return { ok: false, error: "tooLong" }
  if (LINK.test(message)) return { ok: false, error: "link" }
  return { ok: true, message }
}

const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

/** 한국 시각으로 "12월 31일 23:58"처럼 쓴다. */
export function formatWrittenAt(date: Date): string {
  const part = Object.fromEntries(dateFormat.formatToParts(date).map(({ type, value }) => [type, value]))
  return `${part.month}월 ${part.day}일 ${part.hour}:${part.minute}`
}
