import { generateObject } from 'ai'
import { qwenMax } from '../providers/qwen'
import {
  XhsCopywritingOutput,
  XhsCopywritingOutputSchema,
  XhsContentStrategyBrief,
} from '../schemas/xhsNote'
import { agentSystemPrompts } from '../config/agentConfig'
import { buildCopywritingPrompt } from '../utils/promptBuilder'

/**
 * Content Writer Agent - writes final copy based on strategy
 */
export async function runContentWriterAgent(
  strategy: XhsContentStrategyBrief,
): Promise<XhsCopywritingOutput> {
  const strategyJson = JSON.stringify(strategy, null, 2)
  const prompt = buildCopywritingPrompt(strategyJson)

  const { object } = await generateObject({
    model: qwenMax,
    schema: XhsCopywritingOutputSchema,
    system: agentSystemPrompts.contentWriter,
    prompt,
    temperature: 0.8,
    topP: 0.95,
  })

  return object
}
