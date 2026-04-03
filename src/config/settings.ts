import { z } from 'zod'

const SettingsSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'staging', 'production'])
    .default('development'),
  PORT: z.coerce.number().default(8072),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  LLM_API_KEY: z.string().min(1, 'LLM_API_KEY is required'),
  LLM_REGION: z.enum(['cn', 'intl', 'finance']).default('cn'),
  LLM_TIMEOUT_MS: z.coerce.number().default(600_000),
  LLM_RETRY_COUNT: z.coerce.number().min(0).max(10).default(3),
  API_KEYS: z.string().default(''),
  XHS_IMAGE_MAX_SIZE: z.coerce.number().default(1024),
  XHS_IMAGE_QUALITY: z.coerce.number().min(1).max(100).default(85),
  XHS_MAX_IMAGES: z.coerce.number().default(20),
  CREW_EXECUTION_TIMEOUT_MS: z.coerce.number().default(600_000),
  DATA_OUTPUT_DIR: z.string().default('./data/output'),
})

export type Settings = z.infer<typeof SettingsSchema>

function parseSettings(): Settings {
  try {
    return SettingsSchema.parse(process.env)
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.errors.map(
        (e) => `${e.path.join('.')}: ${e.message}`,
      )
      throw new Error(
        `Configuration validation failed:\n${messages.join('\n')}`,
      )
    }
    throw error
  }
}

export const settings = parseSettings()

export function getValidApiKeys(): Set<string> {
  if (!settings.API_KEYS) return new Set()
  return new Set(
    settings.API_KEYS.split(',')
      .map((k) => k.trim())
      .filter(Boolean),
  )
}
