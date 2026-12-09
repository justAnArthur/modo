import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Every class-like token, and every class string of two or more, in a string literal of ui and the kits. */
export function usedClasses(root: string) {
  const tokens = new Set<string>()
  const strings = new Set<string>()
  for (const dir of [root, join(root, '../kits')]) {
    const files = globSync('**/*.{ts,tsx,mdx}', { cwd: dir, exclude: p => /node_modules|dist|\.modo-tmp/.test(p) })
    for (const file of files) {
      for (const [, literal = ''] of readFileSync(join(dir, file), 'utf8').matchAll(/['"`]([^'"`\n]*)['"`]/g)) {
        const parts = literal
          .split(/\s+/)
          .filter(part => /^[!a-z0-9@*:[\]()\-./%#_,=&>+~]+$/.test(part) && /[a-z]/.test(part))
        for (const part of parts) tokens.add(part)
        if (parts.length > 1) strings.add(parts.join(' '))
      }
    }
  }
  return { tokens: [...tokens], strings: [...strings] }
}
