import 'dotenv/config'
import { serve } from '@hono/node-server'
import { createApp } from './app'
import { settings } from './config/settings'

const app = createApp()

console.log('🚀 Starting XHS Note Generator...')
console.log(`   Environment: ${settings.NODE_ENV}`)
console.log(`   Port: ${settings.PORT}`)
console.log(`   LLM Region: ${settings.LLM_REGION}`)
console.log(`   Image Max Size: ${settings.XHS_IMAGE_MAX_SIZE}px`)
console.log(`   Max Images: ${settings.XHS_MAX_IMAGES}`)

serve(
  {
    fetch: app.fetch,
    port: settings.PORT,
  },
  (info) => {
    console.log(`✅ Server running at http://localhost:${info.port}`)
    console.log(`   Health: http://localhost:${info.port}/health/live`)
    console.log(
      `   Docs: http://localhost:${info.port}/api/v1/xhs/notes/report (POST)`,
    )
  },
)
