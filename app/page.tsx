import { FirstSongApp } from "@/components/FirstSongApp"
import { getSongContent, parseSongNumber } from "@/lib/data"

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ s?: string | string[] }>
}) {
  const number = parseSongNumber((await searchParams).s)
  return <FirstSongApp friend={number === null ? null : await getSongContent(number)} />
}
