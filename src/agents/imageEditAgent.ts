import { generateObject } from 'ai'
import { qwenVL } from '../providers/qwen'
import {
  XhsImageInput,
  XhsImageEditPlan,
  XhsImageEditPlanSchema,
  XhsImageVisualAnalysis,
} from '../schemas/xhsNote'
import { agentSystemPrompts } from '../config/agentConfig'
import { buildImageEditPrompt } from '../utils/promptBuilder'
import { readFileAsBase64DataUrl } from '../utils/imageUtils'

/**
 * Image Editor Agent - creates editing plans for images
 */
export async function runImageEditAgent(
  image: XhsImageInput,
  visualAnalysis: XhsImageVisualAnalysis,
  ideaText: string,
): Promise<XhsImageEditPlan> {
  const dataUrl = await readFileAsBase64DataUrl(image.localPath)
  const visualSummary = `${visualAnalysis.subjectDescription} - ${visualAnalysis.atmosphereVibe}`
  const prompt = buildImageEditPrompt(image, ideaText, visualSummary)

  const { object } = await generateObject({
    model: qwenVL,
    schema: XhsImageEditPlanSchema,
    system: agentSystemPrompts.imageEditor,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image', image: dataUrl },
        ],
      },
    ],
    temperature: 0.7,
    topP: 0.95,
  })

  return object as XhsImageEditPlan
}
