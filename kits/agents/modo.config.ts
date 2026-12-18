import { defineConfig } from '@justanarthur/modo/config'

export default defineConfig({
  name: 'modo ui agents',
  description:
    'The organic design system of just-agents on modo-ui: a stone and forest theme, and the components its canvas and its landing page share.',
  css: './global.css',
  logo: '../../ui/modo.components.tsx#Logo',
  favicon: '../../.github/brand/favicon.svg',
  url: 'https://justanarthur.github.io/modo/agents/',
  repo: { url: 'https://github.com/justAnArthur/modo', dir: 'kits/agents' },
  socials: {
    github: 'https://github.com/justAnArthur/modo',
    npm: 'https://www.npmjs.com/package/@justanarthur/modo-ui-agents',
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
