import {
  XhsNoteIdeaRequest,
  XhsVisualBatchReport,
  XhsImageEditBatchReport,
  XhsNoteFinalReport,
} from '../../schemas/xhsNote'
import { runVisualAnalysisAgent } from '../visualAnalystAgent'
import { runImageEditAgent } from '../imageEditAgent'
import { runGrowthStrategistAgent } from '../growthStrategistAgent'
import { runContentWriterAgent } from '../contentWriterAgent'
import { runSeoExpertAgent } from '../seoExpertAgent'
import { settings } from '../../config/settings'

/**
 * Helper for Promise.race with timeout
 */
function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string,
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(
        () => reject(new Error(`${label} timed out after ${timeoutMs}ms`)),
        timeoutMs,
      ),
    ),
  ])
}

/**
 * Main three-phase orchestration pipeline
 */
export async function runXhsNotePipeline(
  request: XhsNoteIdeaRequest,
): Promise<[XhsNoteFinalReport | null, string]> {
  try {
    console.log(`[Pipeline] Starting with ${request.images.length} images`)

    // ========== PHASE 1: Concurrent Visual Analysis ==========
    console.log('[Phase 1] Running visual analysis...')
    const visualResults = await withTimeout(
      Promise.all(
        request.images.map((img) =>
          runVisualAnalysisAgent(img, request.ideaText),
        ),
      ),
      settings.CREW_EXECUTION_TIMEOUT_MS,
      'Phase 1',
    )

    const visualById = new Map(visualResults.map((v) => [v.imageId, v]))
    const visualBatch: XhsVisualBatchReport = {
      userRawIntent: request.ideaText,
      imagesVisual: visualResults,
      summary: `已分析 ${visualResults.length} 张图片，整体视觉评分满意`,
    }
    console.log(`[Phase 1] Completed: ${visualResults.length} images analyzed`)

    // ========== PHASE 2: Concurrent Image Editing ==========
    console.log('[Phase 2] Running image editing plans...')
    const editResults = await withTimeout(
      Promise.all(
        request.images
          .filter((img) => visualById.has(img.imageId))
          .map((img) =>
            runImageEditAgent(
              img,
              visualById.get(img.imageId)!,
              request.ideaText,
            ),
          ),
      ),
      settings.CREW_EXECUTION_TIMEOUT_MS,
      'Phase 2',
    )

    const editById = new Map(editResults.map((e) => [e.imageId, e]))
    const editBatch: XhsImageEditBatchReport = {
      imagesEditPlan: editResults,
      summary: `已制定 ${editResults.length} 张图片的编辑方案`,
    }
    console.log(`[Phase 2] Completed: ${editResults.length} images edited`)

    // ========== PHASE 3: Sequential Content Creation ==========
    console.log('[Phase 3] Running content creation pipeline...')

    // 3a. Growth Strategy
    const strategy = await withTimeout(
      runGrowthStrategistAgent(request.ideaText, visualBatch, editBatch),
      settings.CREW_EXECUTION_TIMEOUT_MS,
      'Phase 3a (Strategy)',
    )
    console.log('[Phase 3a] Strategy brief created')

    // 3b. Copywriting
    const copywriting = await withTimeout(
      runContentWriterAgent(strategy),
      settings.CREW_EXECUTION_TIMEOUT_MS,
      'Phase 3b (Copywriting)',
    )
    console.log('[Phase 3b] Copywriting completed')

    // 3c. SEO Optimization
    const seoNote = await withTimeout(
      runSeoExpertAgent(strategy, copywriting),
      settings.CREW_EXECUTION_TIMEOUT_MS,
      'Phase 3c (SEO)',
    )
    console.log('[Phase 3c] SEO optimization completed')

    // ========== Final Report Generation ==========
    const imagesWithPlans = request.images
      .filter((img) => visualById.has(img.imageId) && editById.has(img.imageId))
      .map((img) => ({
        imageId: img.imageId,
        fileName: img.fileName,
        analysis: visualById.get(img.imageId)!,
        editPlan: editById.get(img.imageId)!,
      }))

    const finalReport: XhsNoteFinalReport = {
      ideaText: request.ideaText,
      visualBatchReport: visualBatch,
      editBatchReport: editBatch,
      strategyBrief: strategy,
      copywriting,
      seoNote,
      imagesWithPlans,
    }

    console.log('[Pipeline] ✓ Successfully completed all phases')
    return [finalReport, '']
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    console.error(`[Pipeline] ✗ Error: ${errorMsg}`)
    return [null, errorMsg]
  }
}

/**
 * Generate human-readable final report string
 */
export function generateFinalReportString(report: XhsNoteFinalReport): string {
  const lines: string[] = []

  lines.push('='.repeat(60))
  lines.push('小红书爆款笔记生成报告')
  lines.push('='.repeat(60))
  lines.push('')

  lines.push('【 原始意图 】')
  lines.push(report.ideaText)
  lines.push('')

  lines.push('【 SEO 优化标题 】')
  lines.push(report.seoNote.optimizedTitle)
  lines.push('')

  lines.push('【 优化内容 】')
  lines.push(report.seoNote.optimizedContent)
  lines.push('')

  lines.push('【 推荐图片顺序 】')
  report.seoNote.optimizedPictureOrder.forEach((id, idx) => {
    lines.push(`  ${idx + 1}. ${id}`)
  })
  lines.push('')

  lines.push('【 热门话题标签 】')
  lines.push(report.seoNote.tags.join(' '))
  lines.push('')

  lines.push('【 图片编辑方案 】')
  report.imagesWithPlans.forEach((img, idx) => {
    lines.push(`${idx + 1}. ${img.fileName} (${img.imageId})`)
    lines.push(`   编辑策略：${img.editPlan.overallEditStrategy}`)
    if (img.editPlan.isRecommendedAsCover) {
      lines.push(`   ⭐ 建议作为封面`)
    }
    if (img.editPlan.riskAndPitfallNotes) {
      lines.push(`   ⚠️  风险提示：${img.editPlan.riskAndPitfallNotes}`)
    }
    lines.push('')
  })

  lines.push('【 策略总结 】')
  lines.push(`目标用户：${report.strategyBrief.targetAudiencePersona}`)
  lines.push(`核心痛点：${report.strategyBrief.corePainPoint}`)
  lines.push(`互动策略：${report.strategyBrief.engagementStrategy}`)
  lines.push(`保存策略：${report.strategyBrief.retentionStrategy}`)
  lines.push('')

  lines.push('【 SEO 关键词 】')
  report.strategyBrief.seoKeywords.forEach((kw) => {
    lines.push(`  • ${kw}`)
  })
  lines.push('')

  lines.push('='.repeat(60))

  return lines.join('\n')
}
