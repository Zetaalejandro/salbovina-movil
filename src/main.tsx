import { Capacitor } from '@capacitor/core'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './presentation/App'
import CloudGate from './presentation/CloudGate'
import { cloudConfigured, cloudRequested } from './infrastructure/supabase-auth'
import './styles.css'
import './v05.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{import.meta.env.VITE_APP_MODE==='demo'&&!import.meta.env.PROD&&<div className="demo-environment-label">ENTORNO DE PRUEBAS</div>}{cloudRequested&&!cloudConfigured?<main className="cloud-login"><section className="cloud-login-card"><h1>Configuración pendiente</h1><p>Completa la URL y la clave publicable de Supabase en .env.local. Para probar datos ficticios, selecciona VITE_APP_MODE=demo.</p></section></main>:cloudConfigured ? <CloudGate/> : <App/>}</React.StrictMode>,
)

import './presentation/advanced.css'
import { registerSW } from 'virtual:pwa-register'
if(!Capacitor.isNativePlatform())registerSW({onOfflineReady(){console.info('Aplicación disponible sin conexión.')},onNeedRefresh(){window.dispatchEvent(new Event('salbovina-update-ready'))}})
