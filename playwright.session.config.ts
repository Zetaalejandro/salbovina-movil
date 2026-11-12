import {defineConfig,devices} from '@playwright/test'
export default defineConfig({testDir:'tests/e2e',testMatch:'session.spec.ts',timeout:30000,workers:1,use:{baseURL:'http://127.0.0.1:4185',...devices['iPhone 13'],browserName:'chromium',channel:'msedge',trace:'off'},webServer:{command:'node scripts/preview-auth-test.mjs',url:'http://127.0.0.1:4185',reuseExistingServer:false}})
