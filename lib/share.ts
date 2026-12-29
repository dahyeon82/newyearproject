/** shared: 공유함, copied: 복사함, cancelled: 이용자가 닫음, manual: 둘 다 막혀 직접 복사해야 함 */
export type ShareOutcome = "shared" | "copied" | "cancelled" | "manual"

/** 공유 창 → 복사 → 직접 복사 순서로 시도한다. (SH-1~SH-4) */
export async function shareOrCopy(text: string): Promise<ShareOutcome> {
  if (typeof navigator.share === "function") {
    try {
      // 문구 안에 링크가 있다. url을 따로 넘기면 링크가 두 번 붙는 앱이 있다.
      await navigator.share({ text })
      return "shared"
    } catch (error) {
      const name = error instanceof Error ? error.name : ""
      // InvalidStateError는 공유 창이 이미 열려 있다는 뜻이다.
      if (name === "AbortError" || name === "InvalidStateError") return "cancelled"
    }
  }
  return (await copyText(text)) ? "copied" : "manual"
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return copyWithSelection(text)
  }
}

// 클립보드 기능이 없는 앱 안 브라우저에서 쓰는 예전 방식
function copyWithSelection(text: string): boolean {
  const focused = document.activeElement
  const area = document.createElement("textarea")
  area.value = text
  area.setAttribute("readonly", "")
  area.style.position = "fixed"
  area.style.opacity = "0"
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand("copy")
  } catch {
    ok = false
  }
  area.remove()
  if (focused instanceof HTMLElement) focused.focus({ preventScroll: true })
  return ok
}
