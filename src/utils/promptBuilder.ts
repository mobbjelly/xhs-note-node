import { XhsImageInput } from '../schemas/xhsNote'
import { taskDescriptions } from '../config/agentConfig'

/**
 * Build visual analysis prompt with variable substitution
 */
export function buildVisualAnalysisPrompt(
  image: XhsImageInput,
  ideaText: string,
): string {
  const template = taskDescriptions.visualAnalysis
  return template
    .replace('{idea_text}', ideaText)
    .replace('{image_info}', `Image: ${image.fileName} (ID: ${image.imageId})`)
}

/**
 * Build image edit plan prompt
 */
export function buildImageEditPrompt(
  image: XhsImageInput,
  ideaText: string,
  visualSummary: string,
): string {
  const template = taskDescriptions.imageEditPlan
  return template
    .replace('{idea_text}', ideaText)
    .replace('{image_info}', `Image: ${image.fileName} (ID: ${image.imageId})`)
    .replace('{visual_analysis}', visualSummary)
}

/**
 * Build content strategy prompt
 */
export function buildContentStrategyPrompt(
  ideaText: string,
  visualReportJson: string,
  editReportJson: string,
): string {
  const template = taskDescriptions.contentStrategy
  return template
    .replace('{idea_text}', ideaText)
    .replace('{visual_report}', visualReportJson)
    .replace('{edit_report}', editReportJson)
}

/**
 * Build copywriting prompt
 */
export function buildCopywritingPrompt(strategyJson: string): string {
  const template = taskDescriptions.copywriting
  return template.replace('{content_strategy}', strategyJson)
}

/**
 * Build SEO optimization prompt
 */
export function buildSeoOptimizationPrompt(
  strategyJson: string,
  copywritingJson: string,
): string {
  const template = taskDescriptions.seoOptimization
  return template
    .replace('{content_strategy}', strategyJson)
    .replace('{copywriting}', copywritingJson)
}
