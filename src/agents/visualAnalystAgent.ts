import { generateObject } from 'ai'
import { qwenVL } from '../providers/qwen'
import {
  XhsImageInput,
  XhsImageVisualAnalysis,
  XhsImageVisualAnalysisSchema,
} from '../schemas/xhsNote'
import { agentSystemPrompts } from '../config/agentConfig'
import { buildVisualAnalysisPrompt } from '../utils/promptBuilder'
import { readFileAsBase64DataUrl } from '../utils/imageUtils'

/**
 * Visual Analyst Agent - analyzes image visually with multimodal capability
 */
export async function runVisualAnalysisAgent(
  image: XhsImageInput,
  ideaText: string,
): Promise<XhsImageVisualAnalysis> {
  const dataUrl = await readFileAsBase64DataUrl(image.localPath)
  const prompt = buildVisualAnalysisPrompt(image, ideaText)

  const { object } = await generateObject({
    model: qwenVL,
    schema: XhsImageVisualAnalysisSchema,
    system: agentSystemPrompts.visualAnalyst,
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

  return object as XhsImageVisualAnalysis
}
