/*
 * Mock: cover art for the docs, generated SVG data URLs (the model's artwork
 * is an image URL, as the provider hands it), so nothing loads from the
 * network. Pictures are content, not the theme: like a photo, they keep
 * their own colors in both schemes.
 */

// Two stops each, %23-escaped for the data URL.
const PAIRS = [
  ['%23FF8A5B', '%23B4235A'],
  ['%236B97FF', '%231E2A4A'],
  ['%2340C9A2', '%23145C68'],
  ['%23F5C66B', '%23D9572B'],
  ['%23B48CFF', '%233A1F6B'],
  ['%23FF6FB5', '%236B1F8C'],
  ['%2394D46B', '%231F5A3A'],
  ['%23E8E3D9', '%238A8274'],
] as const

const SHAPES = [
  "<circle cx='70' cy='70' r='22' fill='%23ffffff' fill-opacity='.22'/>",
  "<rect x='18' y='18' width='64' height='64' rx='32' fill='none' stroke='%23ffffff' stroke-opacity='.3' stroke-width='3'/>",
  "<path d='M0 70 Q50 40 100 70 V100 H0Z' fill='%23000000' fill-opacity='.18'/>",
  "<circle cx='30' cy='32' r='10' fill='%23ffffff' fill-opacity='.35'/><circle cx='72' cy='68' r='26' fill='%23000000' fill-opacity='.15'/>",
] as const

/** A square cover, the same for the same seed. */
export function cover(seed: number) {
  const [from, to] = PAIRS[seed % PAIRS.length]!
  const shape = SHAPES[Math.floor(seed / PAIRS.length) % SHAPES.length]
  return `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><linearGradient id='a' x1='0' y1='0' x2='1' y2='1'><stop stop-color='${from}'/><stop offset='1' stop-color='${to}'/></linearGradient><rect width='100' height='100' fill='url(%23a)'/>${shape}</svg>`
}
