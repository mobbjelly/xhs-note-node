import { Hono } from 'hono'

const router = new Hono()

/**
 * GET /health/live - Liveness probe
 */
router.get('/health/live', (c) => {
  return c.json(
    {
      status: 'alive',
      timestamp: new Date().toISOString(),
    },
    200,
  )
})

/**
 * GET /health/ready - Readiness probe
 */
router.get('/health/ready', (c) => {
  return c.json(
    {
      status: 'ready',
      timestamp: new Date().toISOString(),
    },
    200,
  )
})

export default router
