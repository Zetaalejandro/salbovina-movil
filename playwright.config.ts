import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
 testDir:'tests/e2e',timeout:90000,workers:1,
 use:{baseURL:'http://127.0.0.1:4173',trace:'retain-on-failure'},
 projects:[{name:'mobile-edge',use:{...devices['iPhone 13'],defaultBrowserType:'chromium',isMobile:true,browserName:'chromium',channel:'msedge'}}],
 webServer:{command:'npm run preview -- --host 127.0.0.1 --port 4173',url:'http://127.0.0.1:4173',reuseExistingServer:true},
})
