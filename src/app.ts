import { Hono } from 'hono'
import { logger } from 'hono/logger'
import xhsNoteRouter from './api/routes/xhsNote'
import healthRouter from './api/routes/health'

export function createApp(): Hono<{
  Variables: {
    requestId: string
  }
}> {
  const app = new Hono<{
    Variables: {
      requestId: string
    }
  }>()

  // Middleware
  app.use(logger())

  // Request ID middleware
  app.use(async (c, next) => {
    const requestId = c.req.header('x-request-id') || crypto.randomUUID()
    c.set('requestId', requestId)
    c.header('X-Request-ID', requestId)
    await next()
  })

  // Routes
  app.route('/', healthRouter)
  app.route('/', xhsNoteRouter)

  // 404 handler
  app.notFound((c) => {
    return c.json(
      {
        code: 404,
        message: '端点不存在',
        data: null,
      },
      404,
    )
  })

  // Error handler
  app.onError((error, c) => {
    console.error('Unhandled error:', error)
    return c.json(
      {
        code: 500,
        message: '服务器内部错误',
        data: null,
      },
      500,
    )
  })

  return app
}
