import { Hono } from 'hono'
import { generateXhsNoteReport } from '../../services/xhsNoteService'

const router = new Hono()

/**
 * POST /api/v1/xhs/notes/report
 * Generate viral Xiaohongshu note from images and idea
 */
router.post('/api/v1/xhs/notes/report', async (c) => {
  const requestId = c.req.header('x-request-id') || crypto.randomUUID()

  try {
    // Parse multipart form data
    const formData = await c.req.formData()
    const ideaText = formData.get('idea_text')

    if (!ideaText || typeof ideaText !== 'string') {
      return c.json(
        {
          code: 1,
          message: '创作意图不能为空',
          data: null,
          requestId,
        },
        400,
      )
    }

    // Extract image files
    const files: Array<{ filename: string; buffer: Buffer }> = []
    for (const [key, value] of formData) {
      if (key === 'images' && value instanceof File) {
        const buffer = await value.arrayBuffer()
        files.push({
          filename: value.name,
          buffer: Buffer.from(buffer),
        })
      }
    }

    if (files.length === 0) {
      return c.json(
        {
          code: 1,
          message: '请上传至少一张图片',
          data: null,
          requestId,
        },
        400,
      )
    }

    console.log(
      `[API] POST /api/v1/xhs/notes/report - Request ID: ${requestId}, Files: ${files.length}`,
    )

    // Generate report
    const [reportString, error] = await generateXhsNoteReport(ideaText, files)

    if (error || !reportString) {
      return c.json(
        {
          code: 1,
          message: `小红书笔记生成失败: ${error}`,
          data: null,
          requestId,
        },
        500,
      )
    }

    return c.json(
      {
        code: 0,
        message: 'ok',
        data: {
          report: reportString,
        },
        requestId,
      },
      200,
    )
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    console.error(`[API] Error: ${errorMsg}`)

    return c.json(
      {
        code: 1,
        message: `服务器错误: ${errorMsg}`,
        data: null,
        requestId,
      },
      500,
    )
  }
})

export default router
