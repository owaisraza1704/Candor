import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Landing from './Landing'
import './styles.css'
import './landing.css'

const page = window.location.pathname.replace(/\/$/, '') === '/app' ? <App /> : <Landing />

createRoot(document.getElementById('root')!).render(<React.StrictMode>{page}</React.StrictMode>)
