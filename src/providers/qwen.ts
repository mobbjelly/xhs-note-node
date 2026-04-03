import { createOpenAI } from '@ai-sdk/openai'
import { settings } from '../config/settings'

const DASHSCOPE_ENDPOINTS = {
  cn: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  intl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
  finance: 'https://dashscope-finance.aliyuncs.com/compatible-mode/v1',
} as const

const endpoint = DASHSCOPE_ENDPOINTS[settings.LLM_REGION]

const qwenProvider = createOpenAI({
  apiKey: settings.LLM_API_KEY,
  baseURL: endpoint,
})

// Text-only model for strategy, copywriting, SEO
export const qwenMax = qwenProvider('qwen3-max-2026-01-23')

// Multimodal model for visual analysts
export const qwenVL = qwenProvider('qwen3-vl-plus')

export function createQwenProvider(model: string) {
  return qwenProvider(model)
}
