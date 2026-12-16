import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/nunito'
import './index.css'
import './looks.css'
import App from './App.tsx'
import { loadProgress, localDay } from './progress.ts'
import { track } from './track.ts'

// Anonymous counts: a visit, and (at most once a day) a return visit by someone who finished a round
// on an earlier day. The success target counts 'comeback' instead (App.tsx), which needs a finished round.
track('visit')
const today = localDay()
try {
  if (loadProgress().days.some((d) => d < today) && localStorage.getItem('tuxie.returned') !== today) {
    localStorage.setItem('tuxie.returned', today)
    track('return')
  }
} catch {
  // Storage off: no return count, the app still works.
}

/**
 * Dev only: if a render throws, show the error instead of a blank page, and reload the whole page
 * on the next hot update so a fixed save recovers by itself.
 */
let crashed = false
class DevBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  componentDidCatch() {
    crashed = true
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <pre style={{ whiteSpace: 'pre-wrap', padding: 16, color: '#e5304f', font: '13px/1.4 ui-monospace, monospace' }}>
        {String(this.state.error.stack || this.state.error)}
        {'\n\nSave a fix: the page reloads by itself.'}
      </pre>
    )
  }
}
if (import.meta.hot) {
  addEventListener('error', () => (crashed = true))
  import.meta.hot.on('vite:afterUpdate', () => crashed && location.reload())
}

const app = <App />
createRoot(document.getElementById('root')!).render(
  <StrictMode>{import.meta.env.DEV ? <DevBoundary>{app}</DevBoundary> : app}</StrictMode>,
)
