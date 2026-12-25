import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import './styles/call.css'
import './styles/builder.css'
import './styles/motion.css'
import App from './App.jsx'
import Auth from './Auth.jsx'
import Planning from './Planning.jsx'
import Admin from './Admin.jsx'
import Links from './Links.jsx'
import Natal from './Natal.jsx'
import HomePreview from './HomePreview.jsx'
import Settings from './Settings.jsx'
import TestModeBar from './components/TestModeBar.jsx'
import Presence from './components/Presence.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <TestModeBar />
      <Presence />
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/autenticacao" element={<Auth />} />
        <Route path="/planejamento" element={<Planning />} />
        <Route path="/links" element={<Links />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/natal" element={<Natal />} />
        <Route path="/previa-inicio" element={<HomePreview />} />
        <Route path="/configuracoes" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
