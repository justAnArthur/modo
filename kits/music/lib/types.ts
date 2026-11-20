/*
 * The music model as the UI reads it: what a provider (YouTube Music in v1)
 * hands the app, already mapped from its own API. Every browsable thing has
 * the provider's browse id, so a click can open it.
 */

/** An artist as a track or an album credits it; `id` is missing when the provider gives no page for them. */
export interface ArtistRef {
  /** The artist's browse id. */
  id?: string
  name: string
}

/** The album a track is on. */
export interface AlbumRef {
  /** The album's browse id. */
  id: string
  title: string
}

/** A song. */
export interface Track {
  kind: 'track'
  /** The provider's id for the song (a video id on YouTube Music). */
  id: string
  title: string
  artists: ArtistRef[]
  album?: AlbumRef
  /** Its length, in seconds. */
  duration: number
  /** The artwork's URL. */
  artwork?: string
  explicit?: boolean
}

export type AlbumType = 'album' | 'single' | 'ep'

/** An album, single or EP. */
export interface Album {
  kind: 'album'
  /** The album's browse id. */
  id: string
  title: string
  artists: ArtistRef[]
  type?: AlbumType
  year?: number
  /** The artwork's URL. */
  artwork?: string
  /** How many songs, when known before its tracks load. */
  trackCount?: number
  /** Its total length, in seconds. */
  duration?: number
}

/** An artist with a page. */
export interface Artist {
  kind: 'artist'
  /** The artist's browse id. */
  id: string
  name: string
  /** The portrait's URL. */
  artwork?: string
  /** Subscribers, as the provider words it (`'2.1M'`). */
  subscribers?: string
}

/** A playlist: the user's own, a liked-songs list, or one from the provider. */
export interface Playlist {
  kind: 'playlist'
  /** The playlist's browse id (`VLLM` for liked songs on YouTube Music). */
  id: string
  title: string
  /** Who made it. */
  author?: string
  description?: string
  /** The artwork's URL. */
  artwork?: string
  trackCount?: number
  /** Its total length, in seconds. */
  duration?: number
}

/** Anything a card, a search result or a sidebar row can open. */
export type MediaItem = Track | Album | Artist | Playlist

/** A titled row of cards on Home. */
export interface Shelf {
  /** The shelf's own id, when the provider gives one. */
  id?: string
  title: string
  /** A line above the title (`'Start radio from a song'`). */
  strapline?: string
  items: MediaItem[]
}

export type RepeatMode = 'off' | 'all' | 'one'

/** The player, as the provider reports it. */
export interface PlayerState {
  /** What plays, or `null` before anything does. */
  track: Track | null
  playing: boolean
  /** Where playback is, in seconds. */
  position: number
  /** The track's length, in seconds. */
  duration: number
  /** From 0 to 1. */
  volume: number
  muted?: boolean
  shuffle: boolean
  repeat: RepeatMode
}

/** One place in the queue: the same track can sit in it twice, so each entry has an id of its own. */
export interface QueueEntry {
  /** The entry's id (a playlist set video id on YouTube Music). */
  id: string
  track: Track
}

/** What plays now, then what plays next. */
export interface Queue {
  current: Track | null
  upNext: QueueEntry[]
}

/** A search's results, grouped as the provider ranks them. */
export interface SearchResults {
  /** The best match, shown large. */
  top?: MediaItem
  songs: Track[]
  albums: Album[]
  artists: Artist[]
  playlists: Playlist[]
}

/** An artist's page. */
export interface ArtistProfile {
  artist: Artist
  topSongs: Track[]
  albums: Album[]
  singles?: Album[]
}
