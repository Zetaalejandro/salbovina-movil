import {defineConfig,devices} from '@playwright/test'
export default defineConfig({
 testDir:'tests/e2e',testMatch:'pwa.spec.ts',timeout:60000,workers:1,outputDir:'test-results/pwa',
 use:{...devices['iPhone 13'],browserName:'webkit',baseURL:process.env.SALBOVINA_BASE_URL||'http://127.0.0.1:4192',trace:'off'},
 webServer:process.env.SALBOVINA_BASE_URL?undefined:{command:'npm run preview -- --host 127.0.0.1 --port 4192 --strictPort',url:'http://127.0.0.1:4192',reuseExistingServer:false}
})
