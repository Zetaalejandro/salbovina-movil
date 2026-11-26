import { defineConfig } from 'vitest/config'
export default defineConfig({resolve:{alias:{'npm:@supabase/supabase-js@2.57.0':'@supabase/supabase-js'}},test:{include:['tests/**/*.test.ts']}})
