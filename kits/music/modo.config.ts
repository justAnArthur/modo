import { defineConfig } from '@justanarthur/modo/config'

export default defineConfig({
  name: 'modo ui music',
  description:
    'The UI of just-music on modo-ui: the shell with the player as its right aside, shelves, library, search, albums, playlists and artists, the queue and a menu-bar mini player.',
  css: './global.css',
  logo: '../../ui/modo.components.tsx#Logo',
  favicon: '../../.github/brand/favicon.svg',
  url: 'https://justanarthur.github.io/modo/music/',
  repo: { url: 'https://github.com/justAnArthur/modo', dir: 'kits/music' },
  socials: {
    github: 'https://github.com/justAnArthur/modo',
    npm: 'https://www.npmjs.com/package/@justanarthur/modo-ui-music',
  },
  vite: './vite.ts',
  shell: {
    Button: '@justanarthur/modo-ui/docs#Button',
    Code: '@justanarthur/modo-ui/primitives/content/code',
    Select: '@justanarthur/modo-ui/docs#Select',
    Icon: '@justanarthur/modo-ui/docs#Icon',
    Sidebar: '@justanarthur/modo-ui/docs#DocsNav',
    SiteSwitcher: '@justanarthur/modo-ui/docs#SiteSwitcher',
  },
  panel: { items: [{ label: 'Theme', component: '@justanarthur/modo-ui/docs#ThemeSwitcher' }] },
})
