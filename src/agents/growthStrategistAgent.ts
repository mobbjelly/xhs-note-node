import { generateObject } from 'ai'
import { qwenMax } from '../providers/qwen'
import {
  XhsContentStrategyBrief,
  XhsContentStrategyBriefSchema,
  XhsVisualBatchReport,
  XhsImageEditBatchReport,
} from '../schemas/xhsNote'
import { agentSystemPrompts } from '../config/agentConfig'
import { buildContentStrategyPrompt } from '../utils/promptBuilder'

/**
 * Growth Strategist Agent - creates content strategy brief
 */
export async function runGrowthStrategistAgent(
  ideaText: string,
  visualBatch: XhsVisualBatchReport,
  editBatch: XhsImageEditBatchReport,
): Promise<XhsContentStrategyBrief> {
  const visualReportJson = JSON.stringify(visualBatch, null, 2)
  const editReportJson = JSON.stringify(editBatch, null, 2)
  const prompt = buildContentStrategyPrompt(
    ideaText,
    visualReportJson,
    editReportJson,
  )

  const { object } = await generateObject({
    model: qwenMax,
    schema: XhsContentStrategyBriefSchema,
    system: agentSystemPrompts.growthStrategist,
    prompt,
    temperature: 0.8,
    topP: 0.95,
  })

  return object
}
