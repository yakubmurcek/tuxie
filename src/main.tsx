import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/nunito'
import './index.css'
import App from './App.tsx'
import { loadProgress } from './progress.ts'
import { track } from './track.ts'

// Anonymous counts: a visit, and a return visit by someone who finished a round on an earlier day.
track('visit')
const today = new Date().toISOString().slice(0, 10)
if (loadProgress().days.some((d) => d < today)) track('return')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
