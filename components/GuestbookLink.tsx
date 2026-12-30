import Link from "next/link"
import { guestbookCopy } from "@/lib/content"

/** 화면 오른쪽 위의 방명록 버튼. 줄 높이는 그대로 두고 누를 수 있는 범위만 넓힌다. */
export function GuestbookLink() {
  return (
    <Link
      href="/guestbook"
      prefetch={false}
      className="relative shrink-0 border-2 border-foreground px-2.5 font-sans text-sm font-semibold after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {guestbookCopy.link}
    </Link>
  )
}
