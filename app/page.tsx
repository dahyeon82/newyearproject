import { FirstSongApp } from '@/components/FirstSongApp'
import { VIEWS, type View } from '@/lib/content'

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>
}) {
  const { view } = await searchParams
  const initialView: View =
    typeof view === 'string' && (VIEWS as readonly string[]).includes(view) ? (view as View) : 'input'

  return <FirstSongApp key={initialView} initialView={initialView} />
}
