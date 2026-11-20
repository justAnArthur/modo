/*
 * The words and numbers the screens show for the model, pure, so a Server
 * Component or a test can use them.
 */

import type { Album, ArtistRef, MediaItem } from './types'

const pad = (n: number) => String(n).padStart(2, '0')

/** A length as a clock: `3:07`, `1:02:45`. */
export function formatDuration(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`
}

/** A total length in words: `48 min`, `2 hr 5 min`. */
export function formatTotal(seconds: number) {
  const minutes = Math.round(seconds / 60)
  const h = Math.floor(minutes / 60)
  if (!h) return `${minutes} min`
  return minutes % 60 ? `${h} hr ${minutes % 60} min` : `${h} hr`
}

/** Credited artists, joined: `Ada & Bo`, `Ada, Bo & Cy`. */
export function artistNames(artists: ArtistRef[]) {
  const names = artists.map(a => a.name)
  if (names.length < 2) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} & ${names.at(-1)}`
}

const ALBUM_TYPE: Record<NonNullable<Album['type']>, string> = { album: 'Album', single: 'Single', ep: 'EP' }

/** What kind of thing an item is, in a word. */
export function kindLabel(item: MediaItem) {
  if (item.kind === 'album') return ALBUM_TYPE[item.type ?? 'album']
  if (item.kind === 'artist') return 'Artist'
  if (item.kind === 'playlist') return 'Playlist'
  return 'Song'
}

/** The line under an item's title on a card or a result: its kind and who made it. */
export function itemSubtitle(item: MediaItem) {
  if (item.kind === 'artist') return item.subscribers ? `Artist · ${item.subscribers} subscribers` : 'Artist'
  if (item.kind === 'playlist') return [kindLabel(item), item.author].filter(Boolean).join(' · ')
  if (item.kind === 'album') return [kindLabel(item), artistNames(item.artists), item.year].filter(Boolean).join(' · ')
  return [artistNames(item.artists), item.album?.title].filter(Boolean).join(' · ')
}

/** An item's title: an artist's name, anything else's title. */
export function itemTitle(item: MediaItem) {
  return item.kind === 'artist' ? item.name : item.title
}

/** Songs and length in words: `12 songs · 48 min`. */
export function countLine(count?: number, seconds?: number) {
  return [count !== undefined && `${count} ${count === 1 ? 'song' : 'songs'}`, seconds && formatTotal(seconds)]
    .filter(Boolean)
    .join(' · ')
}
