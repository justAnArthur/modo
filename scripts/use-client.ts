// The bunup plugin ui and every kit build with. RSC hosts (Next.js) read
// 'use client' only in a file's directive prologue. Bun leaves a module's
// directive below its chunk's hoisted imports (1.4), or on the entry that
// re-exports it and not on the chunk holding its code (1.5), so the plugin
// decides from the sources: an output gets the directive exactly when it holds
// a client module, by the `// <path>` line Bun writes above each module.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

interface OnBuildDone {
  files: { fullPath: string; dts: boolean }[]
  meta: { rootDir: string }
}

const DIRECTIVE = /^['"]use client['"];?\n/gm
const MODULE = /^\/\/ (\S+\.[jt]sx?)$/gm
// comments and other directives may come before it, as the prologue allows
const CLIENT_SOURCE =
  /^\uFEFF?(?:\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/|['"](?!use client['"])[^'"\n]*['"];?))*\s*['"]use client['"]/

function clientSourceTest(rootDir: string) {
  const seen = new Map<string, boolean>()
  return (path: string) => {
    let client = seen.get(path)
    if (client === undefined) {
      const source = join(rootDir, path)
      if (!existsSync(source))
        throw new Error(`use-client: ${source}, named by a module line in the output, does not exist`)
      client = CLIENT_SOURCE.test(readFileSync(source, 'utf8'))
      seen.set(path, client)
    }
    return client
  }
}

export const useClient = {
  name: 'use-client',
  hooks: {
    onBuildDone({ files, meta }: OnBuildDone) {
      const isClient = clientSourceTest(meta.rootDir)
      let marked = 0
      for (const { fullPath, dts } of files) {
        if (dts || !fullPath.endsWith('.js')) continue
        const code = readFileSync(fullPath, 'utf8')
        const stripped = code.replace(DIRECTIVE, '')
        // every module line is read, so one naming no source fails even after a client one
        const clients = [...code.matchAll(MODULE)].filter(([, path]) => path !== undefined && isClient(path))
        const holdsClient = clients.length > 0
        if (holdsClient) marked++
        const output = holdsClient ? `"use client";\n${stripped}` : stripped
        if (output !== code) writeFileSync(fullPath, output)
      }
      if (marked === 0)
        throw new Error('use-client: no output holds a client module, by the `// <path>` lines Bun writes')
    },
  },
}
