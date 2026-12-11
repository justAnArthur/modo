import { hydrateRoot } from 'react-dom/client'
import { NativeAccordions } from './accordion-native-tree'

// Hydrates the server HTML the test put in #root; a mismatch lands in
// `window.hydrationErrors`.
const errors: string[] = []
Object.assign(window, { hydrationErrors: errors })
hydrateRoot(document.getElementById('root')!, <NativeAccordions />, {
  onRecoverableError: error => errors.push(String(error)),
})
