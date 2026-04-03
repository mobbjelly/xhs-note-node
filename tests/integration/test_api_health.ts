import { describe, it, expect } from 'vitest'
import { createApp } from '../../src/app'

describe('Health Check API', () => {
  const app = createApp()

  it('should return alive status for /health/live', async () => {
    const res = await app.request('/health/live')
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data).toHaveProperty('status', 'alive')
    expect(data).toHaveProperty('timestamp')
  })

  it('should return ready status for /health/ready', async () => {
    const res = await app.request('/health/ready')
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data).toHaveProperty('status', 'ready')
    expect(data).toHaveProperty('timestamp')
  })
})
