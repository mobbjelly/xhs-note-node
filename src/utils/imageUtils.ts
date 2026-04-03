import sharp from 'sharp'
import path from 'path'
import { settings } from '../config/settings'

/**
 * Read image file and convert to base64 data URL
 * Optionally resize to max size and adjust quality
 */
export async function readFileAsBase64DataUrl(
  filePath: string,
  maxSizePx = settings.XHS_IMAGE_MAX_SIZE,
  quality = settings.XHS_IMAGE_QUALITY,
): Promise<string> {
  try {
    let pipeline = sharp(filePath)
    const meta = await pipeline.metadata()
    const longEdge = Math.max(meta.width ?? 0, meta.height ?? 0)

    // Resize if needed
    if (maxSizePx > 0 && longEdge > maxSizePx) {
      pipeline = pipeline.resize(maxSizePx, maxSizePx, {
        fit: 'inside',
        withoutEnlargement: true,
      })
    }

    // Determine output format
    const ext = path.extname(filePath).toLowerCase()
    const isPng = ext === '.png' || ext === '.gif'

    let outputBuffer: Buffer
    let mimeType: string

    if (isPng) {
      outputBuffer = await pipeline.png().toBuffer()
      mimeType = 'image/png'
    } else {
      outputBuffer = await pipeline.jpeg({ quality, mozjpeg: true }).toBuffer()
      mimeType = 'image/jpeg'
    }

    const b64 = outputBuffer.toString('base64')
    return `data:${mimeType};base64,${b64}`
  } catch (error) {
    throw new Error(
      `Failed to process image ${filePath}: ${error instanceof Error ? error.message : String(error)}`,
    )
  }
}

/**
 * Compress and save uploaded image to output directory
 */
export async function saveAndCompressImage(
  fileBuffer: Buffer,
  fileName: string,
  outputDir: string,
): Promise<string> {
  try {
    const sanitizedName = sanitizeFileName(fileName)
    const outputPath = path.join(outputDir, sanitizedName)

    let pipeline = sharp(fileBuffer)
    const meta = await pipeline.metadata()
    const longEdge = Math.max(meta.width ?? 0, meta.height ?? 0)

    if (
      settings.XHS_IMAGE_MAX_SIZE > 0 &&
      longEdge > settings.XHS_IMAGE_MAX_SIZE
    ) {
      pipeline = pipeline.resize(
        settings.XHS_IMAGE_MAX_SIZE,
        settings.XHS_IMAGE_MAX_SIZE,
        {
          fit: 'inside',
          withoutEnlargement: true,
        },
      )
    }

    const isPng = fileName.toLowerCase().endsWith('.png')
    if (isPng) {
      await pipeline.png().toFile(outputPath)
    } else {
      await pipeline
        .jpeg({ quality: settings.XHS_IMAGE_QUALITY, mozjpeg: true })
        .toFile(outputPath)
    }

    return outputPath
  } catch (error) {
    throw new Error(
      `Failed to compress image ${fileName}: ${error instanceof Error ? error.message : String(error)}`,
    )
  }
}

/**
 * Sanitize file name for security (prevent path traversal)
 */
export function sanitizeFileName(fileName: string): string {
  // Remove path traversal attempts
  let safe = fileName.replace(/\.\./g, '').replace(/[\/\\]/g, '_')

  // Keep only safe characters and common extensions
  safe = safe.replace(/[^a-zA-Z0-9._-]/g, '_')

  // Limit length
  if (safe.length > 255) {
    const ext = path.extname(safe)
    safe = safe.substring(0, 255 - ext.length) + ext
  }

  return safe || 'image.jpg'
}
