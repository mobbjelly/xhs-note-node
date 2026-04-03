import { mkdir, rm, writeFile } from 'fs/promises'
import path from 'path'
import { randomBytes } from 'crypto'
import { XhsNoteIdeaRequest, XhsImageInput } from '../schemas/xhsNote'
import { saveAndCompressImage } from '../utils/imageUtils'
import {
  runXhsNotePipeline,
  generateFinalReportString,
} from '../agents/pipeline/xhsNotePipeline'
import { settings } from '../config/settings'

/**
 * Generate unique run ID
 */
function generateRunId(): string {
  return randomBytes(4).toString('hex')
}

/**
 * Sanitize uploaded files and prepare for processing
 */
export async function prepareUploadedFiles(
  files: Array<{ filename: string; buffer: Buffer }>,
  outputDir: string,
): Promise<XhsImageInput[]> {
  const images: XhsImageInput[] = []

  for (const file of files) {
    const sanitizedName = file.filename
      .replace(/\.\./g, '')
      .replace(/[\/\\]/g, '_')
      .replace(/[^a-zA-Z0-9._-]/g, '_')

    const localPath = await saveAndCompressImage(
      file.buffer,
      sanitizedName,
      outputDir,
    )

    images.push({
      imageId: `img_${randomBytes(4).toString('hex')}`,
      fileName: sanitizedName,
      localPath,
    })
  }

  return images
}

/**
 * Main service function - generates XHS note report
 */
export async function generateXhsNoteReport(
  ideaText: string,
  files: Array<{ filename: string; buffer: Buffer }>,
): Promise<[string | null, string]> {
  const runId = generateRunId()
  const outputDir = path.join(settings.DATA_OUTPUT_DIR, 'xhs_note', runId)

  try {
    // Validate input
    if (files.length === 0) {
      return [null, '请上传至少一张图片']
    }
    if (files.length > settings.XHS_MAX_IMAGES) {
      return [null, `最多支持 ${settings.XHS_MAX_IMAGES} 张图片`]
    }
    if (!ideaText || ideaText.trim().length === 0) {
      return [null, '创作意图不能为空']
    }

    // Create output directory
    await mkdir(outputDir, { recursive: true })
    console.log(`[Service] Run ID: ${runId}, Output Dir: ${outputDir}`)

    // Process uploaded files
    const images = await prepareUploadedFiles(files, outputDir)
    console.log(`[Service] Prepared ${images.length} images`)

    // Build request
    const request: XhsNoteIdeaRequest = {
      ideaText,
      images,
    }

    // Run pipeline
    const [report, error] = await runXhsNotePipeline(request)

    if (error || !report) {
      return [null, error || '生成失败，未知错误']
    }

    // Generate final report string
    const reportString = generateFinalReportString(report)

    // Save report to file
    const reportPath = path.join(outputDir, 'report.txt')
    await writeFile(reportPath, reportString, 'utf-8')

    // Save JSON report
    const jsonPath = path.join(outputDir, 'report.json')
    await writeFile(jsonPath, JSON.stringify(report, null, 2), 'utf-8')

    console.log(`[Service] ✓ Report saved: ${reportPath}`)
    return [reportString, '']
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    console.error(`[Service] ✗ Error: ${errorMsg}`)
    return [null, errorMsg]
  } finally {
    // Cleanup temp directory
    // try {
    //   await rm(outputDir, { recursive: true, force: true })
    //   console.log(`[Service] Cleaned up temp directory: ${outputDir}`)
    // } catch (cleanupError) {
    //   console.error(
    //     `[Service] Failed to cleanup: ${
    //       cleanupError instanceof Error
    //         ? cleanupError.message
    //         : String(cleanupError)
    //     }`,
    //   )
    // }
  }
}
