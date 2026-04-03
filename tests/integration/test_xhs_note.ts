import { describe, it, expect, vi } from 'vitest'
import { createApp } from '../../src/app'

// Mock the service
vi.mock('../../src/services/xhsNoteService', () => ({
  generateXhsNoteReport: vi.fn(),
}))

import { generateXhsNoteReport } from '../../src/services/xhsNoteService'

describe('XHS Note Report API', () => {
  const app = createApp()

  it('should generate report successfully', async () => {
    const mockReport =
      '原始创作意图: 地中海饮食\n生成笔记标题: 测试标题\n生成笔记正文: 测试正文'
    vi.mocked(generateXhsNoteReport).mockResolvedValue([mockReport, null])

    const formData = new FormData()
    formData.append('idea_text', '我想分享最近开始用地中海饮食减脂')

    // Create a mock image file
    const mockImage = new File(['mock image data'], 'test.jpg', {
      type: 'image/jpeg',
    })
    formData.append('images', mockImage)

    const res = await app.request('/api/v1/xhs/notes/report', {
      method: 'POST',
      body: formData,
      headers: {
        'X-API-Key': 'test-key',
      },
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.code).toBe(0)
    expect(data.message).toBe('ok')
    expect(data).toHaveProperty('requestId')
    expect(data.data).toHaveProperty('report', mockReport)
  })

  it('should handle failure when LLM returns error', async () => {
    vi.mocked(generateXhsNoteReport).mockResolvedValue([null, 'LLM 调用超时'])

    const formData = new FormData()
    formData.append('idea_text', '测试')

    const mockImage = new File(['mock image data'], 'test.jpg', {
      type: 'image/jpeg',
    })
    formData.append('images', mockImage)

    const res = await app.request('/api/v1/xhs/notes/report', {
      method: 'POST',
      body: formData,
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.code).toBe(1)
    expect(data.message).toContain('小红书笔记生成失败')
    expect(data).toHaveProperty('requestId')
  })

  it('should return 400 when images are missing', async () => {
    const formData = new FormData()
    formData.append('idea_text', '测试')

    const res = await app.request('/api/v1/xhs/notes/report', {
      method: 'POST',
      body: formData,
    })

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.code).toBe(1)
    expect(data.message).toBe('请上传至少一张图片')
  })

  it('should return 400 when idea_text is missing', async () => {
    const formData = new FormData()
    const mockImage = new File(['mock image data'], 'test.jpg', {
      type: 'image/jpeg',
    })
    formData.append('images', mockImage)

    const res = await app.request('/api/v1/xhs/notes/report', {
      method: 'POST',
      body: formData,
    })

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.code).toBe(1)
    expect(data.message).toBe('创作意图不能为空')
  })
})
