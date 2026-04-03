import { generateObject } from 'ai'
import { qwenMax } from '../providers/qwen'
import {
  XhsSEOOptimizedNote,
  XhsSEOOptimizedNoteSchema,
  XhsContentStrategyBrief,
  XhsCopywritingOutput,
} from '../schemas/xhsNote'
import { agentSystemPrompts } from '../config/agentConfig'
import { buildSeoOptimizationPrompt } from '../utils/promptBuilder'

/**
 * SEO Expert Agent - optimizes content for search
 */
export async function runSeoExpertAgent(
  strategy: XhsContentStrategyBrief,
  copywriting: XhsCopywritingOutput,
): Promise<XhsSEOOptimizedNote> {
  const strategyJson = JSON.stringify(strategy, null, 2)
  const copywritingJson = JSON.stringify(copywriting, null, 2)
  const prompt = buildSeoOptimizationPrompt(strategyJson, copywritingJson)

  const { object } = await generateObject({
    model: qwenMax,
    schema: XhsSEOOptimizedNoteSchema,
    system: agentSystemPrompts.seoExpert,
    prompt,
    temperature: 0.7,
    topP: 0.95,
  })

  return object
}
