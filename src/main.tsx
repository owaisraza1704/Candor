import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Dashboard from './Dashboard'
import Landing from './Landing'
import './styles.css'
import './canvas-tools.css'
import './site-theme.css'
import './landing.css'
import './dashboard.css'

const path = window.location.pathname.replace(/\/$/, '')
const workspaceRoute = path.match(/^\/app\/workspace\/([\w-]+)$/)
const page = workspaceRoute ? <App rootId={workspaceRoute[1]} /> : path === '/app' ? <Dashboard /> : <Landing />

createRoot(document.getElementById('root')!).render(<React.StrictMode>{page}</React.StrictMode>)
