import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from '@/contexts/AuthContext'
import { SessionUserProvider } from '@/contexts/SessionUserContext'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SessionUserProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </SessionUserProvider>
  </StrictMode>,
)

// PROVA DE CI (revertida no commit seguinte): erro de tipo proposital.
export const ciProbe: number = "nao-e-numero"
