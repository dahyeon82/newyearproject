import { FirstSongApp } from "@/components/FirstSongApp"
import { getSongContent, parseSongNumber } from "@/lib/data"
import { listSongs } from "@/lib/data/songs-db"

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ s?: string | string[] }>
}) {
  const number = parseSongNumber((await searchParams).s)
  // 곡 목록을 함께 보내 브라우저에서 고른다. 이용자의 번호를 서버로 보내지 않아도 된다.
  const songs = await listSongs()
  return <FirstSongApp songs={songs} friend={number === null ? null : getSongContent(songs, number)} />
}
