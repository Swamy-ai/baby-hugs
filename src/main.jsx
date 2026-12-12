import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from "react-toastify";
import { SettingsProvider } from './lib/settings.jsx'
import { LanguageProvider } from './lib/i18n.jsx'
import { startInstallCapture } from './lib/install.js'

startInstallCapture()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SettingsProvider>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </SettingsProvider>
    <ToastContainer position="top-center" autoClose={2500} hideProgressBar theme="light" />
  </StrictMode>,
)
