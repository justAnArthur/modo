# @justanarthur/modo-ui-music

The UI of just-music on [modo-ui](https://www.npmjs.com/package/@justanarthur/modo-ui): a desktop music app's
window with the player and its queue as the right aside, Home's shelves, the library, search, album, playlist and artist pages, Now Playing, the
queue and a menu-bar mini player. Presentational: every component takes its data and callbacks as props, in the
model of `lib/types` (a provider such as YouTube Music maps its API to it), so it fits any host (the just-apps
desktop app, a web mock-up).

Artwork is shown as the provider gives it, with nothing drawn over it: controls sit beside a picture, never on it.

Docs and live examples: https://justanarthur.github.io/modo/music/

## Install

```sh
npm install @justanarthur/modo-ui-music @justanarthur/modo-ui @justanarthur/modo-ui-notch react react-dom
```

`@justanarthur/modo-ui`, `@justanarthur/modo-ui-notch` (its `MediaScrubber` and `Equalizer`), `react` and
`react-dom` are peers: the kit uses your copies, so their contexts (size, shape, surface) are the ones your app
provides.

## Styles

Load modo-ui's stylesheet, then the kits' utilities:

```ts
import '@justanarthur/modo-ui/styles.css'
import '@justanarthur/modo-ui-notch/styles.css'
import '@justanarthur/modo-ui-music/styles.css'
```

On UnoCSS or Tailwind, scan the kits' `dist/` with modo-ui's preset instead (see modo-ui's README).

## Usage

```tsx
import { MusicShell, MusicSidebar, PlayerAside, ShelfRow } from '@justanarthur/modo-ui-music'

export function HomeScreen({ shelves, playlists, player, queue, controls }) {
  return (
    <MusicShell
      sidebar={<MusicSidebar value="home" onValueChange={navigate} playlists={playlists} />}
      player={<PlayerAside player={player} queue={queue} {...controls} />}
    >
      {shelves.map(shelf => (
        <ShelfRow key={shelf.title} shelf={shelf} onSelect={open} />
      ))}
    </MusicShell>
  )
}
```

| Export | What it is |
|---|---|
| `Artwork` | A track's, album's, playlist's or artist's picture, square or round, never drawn over; a placeholder without one. |
| `Credits` | Credited artists inline, each one with a page a link to it. |
| `MediaCard` | One track, album, playlist or artist as a card; `MediaCard.Skeleton` while loading. |
| `Transport` | Shuffle, previous, play / pause, next, repeat (off → all → one). |
| `VolumeControl` | Mute and the volume slider, 0 to 1. |
| `TrackList` | Songs, one row each (artwork or number, title, artists, album, length), the current one with level bars; loading and empty states. |
| `MusicShell` | The window: sidebar, the screen, and the player as the right aside (folded by the title bar's toggle or `]`). Nothing along the top or bottom edge, where the menu bar and the Dock sit. |
| `MusicSidebar` | Home, Search, Library and the user's playlists. |
| `PlayerAside` | The player as a right column: artwork, title and artists, scrubber, transport, lyrics and volume, then up next, from a `PlayerState` and a `Queue`. |
| `ShelfRow` | A Home shelf: a title and cards that scroll sideways. |
| `Library` | Playlists, Songs, Albums and Artists in tabs. |
| `SearchView` | The field, then the top result, songs, albums, artists and playlists. |
| `CollectionDetail` | An album's or a playlist's page: header, Play and Shuffle, the songs. |
| `ArtistDetail` | An artist's page: header, top songs, albums and singles. |
| `NowPlayingView` | The artwork large, the scrubber and transport, the queue beside. |
| `QueuePanel` | Now playing and up next, dragged (or keyed) to reorder. |
| `MiniPlayer` | A compact player card (artwork, title, scrubber, transport): the menu-bar popover (`artwork="large"` for a bigger card). |
| `SignIn` | The signed-out screen with its one button. |
| `formatDuration`, `artistNames`, `itemSubtitle`, … | The words and numbers the screens show (`@justanarthur/modo-ui-music/lib/format`). |
| `Track`, `Album`, `Artist`, `Playlist`, `Shelf`, `PlayerState`, `Queue`, … | The model (`@justanarthur/modo-ui-music/lib/types`). |

Each component and block is also a subpath: `@justanarthur/modo-ui-music/components/tracks/track-list`,
`@justanarthur/modo-ui-music/blocks/player-aside`.

## License

MIT © 2026 justAnArthur
