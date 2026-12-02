import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { AppErrorBoundary } from '@/components/AppErrorBoundary'
import { startTelemetry } from '@/services/telemetry'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
)

// Start after the first paint so the boot prefetch keeps the network first.
window.setTimeout(startTelemetry, 0)
