/*
 * Mock: an invented library for the docs (no real artist, album or song), in
 * the shapes a provider hands the app.
 */

import type {
  Album,
  Artist,
  ArtistProfile,
  ArtistRef,
  PlayerState,
  Playlist,
  Queue,
  SearchResults,
  Shelf,
  Track,
} from '../lib/types'
import { cover } from './artwork'

const ref = (artist: Artist): ArtistRef => ({ id: artist.id, name: artist.name })

export const ARTISTS: Artist[] = [
  { kind: 'artist', id: 'UC-low-tide', name: 'Low Tide Choir', artwork: cover(9), subscribers: '1.2M' },
  { kind: 'artist', id: 'UC-mara-vel', name: 'Mara Vel', artwork: cover(12), subscribers: '846K' },
  { kind: 'artist', id: 'UC-paper-moths', name: 'Paper Moths', artwork: cover(19), subscribers: '312K' },
  { kind: 'artist', id: 'UC-ostrava', name: 'Ostrava Nights', artwork: cover(27), subscribers: '2.4M' },
  { kind: 'artist', id: 'UC-juno-reyes', name: 'Juno Reyes', artwork: cover(6), subscribers: '98K' },
  { kind: 'artist', id: 'UC-glasshouse', name: 'Glasshouse', artwork: cover(14), subscribers: '540K' },
]

const [tide, mara, moths, ostrava, juno, glass] = ARTISTS as [Artist, Artist, Artist, Artist, Artist, Artist]

export const ALBUMS: Album[] = [
  {
    kind: 'album',
    id: 'MPRE-salt',
    title: 'Salt & Static',
    artists: [ref(tide)],
    type: 'album',
    year: 2025,
    artwork: cover(1),
    trackCount: 8,
    duration: 2004,
  },
  {
    kind: 'album',
    id: 'MPRE-ember',
    title: 'Ember Season',
    artists: [ref(mara)],
    type: 'album',
    year: 2024,
    artwork: cover(3),
    trackCount: 10,
  },
  {
    kind: 'album',
    id: 'MPRE-folds',
    title: 'Folds',
    artists: [ref(moths)],
    type: 'ep',
    year: 2026,
    artwork: cover(4),
    trackCount: 5,
  },
  {
    kind: 'album',
    id: 'MPRE-tram',
    title: 'Last Tram Home',
    artists: [ref(ostrava)],
    type: 'album',
    year: 2023,
    artwork: cover(10),
    trackCount: 12,
  },
  {
    kind: 'album',
    id: 'MPRE-sunroom',
    title: 'Sunroom',
    artists: [ref(juno), ref(glass)],
    type: 'single',
    year: 2026,
    artwork: cover(13),
    trackCount: 1,
  },
  {
    kind: 'album',
    id: 'MPRE-quiet',
    title: 'Quiet Machines',
    artists: [ref(glass)],
    type: 'album',
    year: 2022,
    artwork: cover(16),
    trackCount: 9,
  },
  {
    kind: 'album',
    id: 'MPRE-harbour',
    title: 'Harbour Lights',
    artists: [ref(tide)],
    type: 'album',
    year: 2021,
    artwork: cover(21),
    trackCount: 11,
  },
]

const [salt, ember, folds, tram, sunroom, quiet, harbour] = ALBUMS as [Album, Album, Album, Album, Album, Album, Album]
const on = (album: Album) => ({ album: { id: album.id, title: album.title }, artwork: album.artwork })

const track = (id: string, title: string, artists: Artist[], album: Album, duration: number, explicit?: boolean) =>
  ({ kind: 'track', id, title, artists: artists.map(ref), ...on(album), duration, explicit }) satisfies Track

/** Salt & Static, in order. */
export const SALT_TRACKS: Track[] = [
  track('v-salt-01', 'Undertow', [tide], salt, 247),
  track('v-salt-02', 'Static on the Line', [tide], salt, 213),
  track('v-salt-03', 'Brine', [tide, mara], salt, 289),
  track('v-salt-04', 'Lantern Low', [tide], salt, 198),
  track('v-salt-05', 'Grey Water', [tide], salt, 264),
  track('v-salt-06', 'The Pier at Four', [tide], salt, 301),
  track('v-salt-07', 'Salt', [tide], salt, 236),
  track('v-salt-08', 'Coming Back In', [tide], salt, 256),
]

export const TRACKS: Track[] = [
  track('v-ember-01', 'Kindling', [mara], ember, 224),
  track('v-folds-02', 'Paper Crane', [moths], folds, 187),
  track('v-tram-03', 'Night Shift', [ostrava], tram, 312, true),
  track('v-sun-01', 'Sunroom', [juno, glass], sunroom, 205),
  track('v-quiet-04', 'Cooling Fans', [glass], quiet, 268),
  track('v-ember-05', 'Slow Burn', [mara], ember, 251),
  ...SALT_TRACKS.slice(0, 3),
  track('v-harbour-02', 'Harbour Lights', [tide], harbour, 279),
  track('v-tram-07', 'Overpass', [ostrava], tram, 233),
  track('v-folds-04', 'Crease', [moths], folds, 176),
]

export const CURRENT = SALT_TRACKS[2]!

export const PLAYLISTS: Playlist[] = [
  {
    kind: 'playlist',
    id: 'VLLM',
    title: 'Liked songs',
    author: 'You',
    artwork: cover(5),
    trackCount: 412,
    duration: 98_400,
  },
  {
    kind: 'playlist',
    id: 'VLPL-late',
    title: 'Late night drive',
    author: 'You',
    description: 'Headlights, empty roads and the radio low.',
    artwork: cover(2),
    trackCount: 38,
    duration: 9_120,
  },
  { kind: 'playlist', id: 'VLPL-focus', title: 'Deep focus', author: 'You', artwork: cover(8), trackCount: 64 },
  { kind: 'playlist', id: 'VLPL-sunday', title: 'Sunday kitchen', author: 'You', artwork: cover(11), trackCount: 27 },
  { kind: 'playlist', id: 'VLPL-run', title: 'Run club', author: 'You', artwork: cover(15), trackCount: 45 },
  {
    kind: 'playlist',
    id: 'VLRD-mix',
    title: 'Your mix',
    author: 'YouTube Music',
    artwork: cover(18),
    trackCount: 50,
  },
]

const [liked, lateNight] = PLAYLISTS as [Playlist, Playlist]

export { lateNight as LATE_NIGHT, liked as LIKED }

export const SHELVES: Shelf[] = [
  { title: 'Quick picks', strapline: 'Start radio from a song', items: TRACKS.slice(0, 8) },
  { title: 'Listen again', items: [salt, lateNight, tide, ember, quiet, mara, tram] },
  { title: 'Mixed for you', items: PLAYLISTS.slice(2) },
  { title: 'New releases', items: [folds, sunroom, salt, ember, harbour] },
]

export const SEARCH: SearchResults = {
  top: tide,
  songs: SALT_TRACKS.slice(0, 4),
  albums: [salt, harbour],
  artists: [tide, mara],
  playlists: [lateNight, PLAYLISTS[5]!],
}

export const ARTIST: ArtistProfile = {
  artist: tide,
  topSongs: [SALT_TRACKS[0]!, SALT_TRACKS[2]!, TRACKS[9]!, SALT_TRACKS[6]!, SALT_TRACKS[1]!],
  albums: [salt, harbour],
  singles: [sunroom],
}

export const PLAYER: PlayerState = {
  track: CURRENT,
  playing: true,
  position: 96,
  duration: CURRENT.duration,
  volume: 0.7,
  shuffle: false,
  repeat: 'off',
}

export const QUEUE: Queue = {
  current: CURRENT,
  upNext: [...SALT_TRACKS.slice(3), ...TRACKS.slice(0, 4)].map((t, i) => ({ id: `q-${i}-${t.id}`, track: t })),
}
