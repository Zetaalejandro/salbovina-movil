import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import CloudGate from './CloudGate'
import { cloudConfigured } from './cloud'
import './styles.css'
import './v05.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{cloudConfigured ? <CloudGate/> : <App/>}</React.StrictMode>,
)
