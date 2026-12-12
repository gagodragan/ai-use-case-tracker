import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import ConfigError from './components/ConfigError.jsx'
import { configError } from './lib/supabase'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {configError ? (
      <ConfigError message={configError} />
    ) : (
      // reducedMotion="user": skip animations when the OS asks for reduced motion
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </MotionConfig>
    )}
  </StrictMode>,
)
