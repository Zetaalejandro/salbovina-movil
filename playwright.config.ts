import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
 testDir:'tests/e2e',timeout:90000,workers:1,
 testMatch:process.env.SALBOVINA_REMOTE_TEST==='1'?'remote.spec.ts':'journey.spec.ts',
 use:{baseURL:process.env.SALBOVINA_BASE_URL||(process.env.SALBOVINA_REMOTE_TEST==='1'?'http://127.0.0.1:4173':'http://127.0.0.1:4174'),trace:process.env.SALBOVINA_REMOTE_TEST==='1'?'off':'retain-on-failure'},
 projects:[{name:'mobile-edge',use:{...devices['iPhone 13'],defaultBrowserType:'chromium',isMobile:true,browserName:'chromium',channel:'msedge'}}],
 webServer:process.env.SALBOVINA_BASE_URL?undefined:process.env.SALBOVINA_REMOTE_TEST==='1'?{command:'npm run preview -- --host 127.0.0.1 --port 4173',url:'http://127.0.0.1:4173',reuseExistingServer:true}:{command:'node scripts/preview-demo.mjs',url:'http://127.0.0.1:4174',reuseExistingServer:false,timeout:120000},
})
