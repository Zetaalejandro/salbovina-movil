import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  build:{rollupOptions:{output:{manualChunks:{react:['react','react-dom'],supabase:['@supabase/supabase-js'],validation:['zod']}}}},
  plugins: [react(), VitePWA({
    registerType:'prompt',
    includeAssets:['logos/*.png','favicon.png','app-icon.svg'],
    manifest:{name:'SALBOVINA Móvil',short_name:'SALBOVINA',lang:'es-CO',start_url:'/',scope:'/',display:'standalone',theme_color:'#b51e36',background_color:'#f8f6f7',icons:[{src:'/app-icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any'}]},
    workbox:{navigateFallback:'/index.html',globPatterns:['**/*.{js,css,html,png,svg,woff2}'],runtimeCaching:[]},
  })],
})
