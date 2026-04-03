import { z } from 'zod'

// ============ Input Models ============

export const XhsImageInputSchema = z.object({
  imageId: z.string(),
  fileName: z.string(),
  localPath: z.string(),
})
export type XhsImageInput = z.infer<typeof XhsImageInputSchema>

export const XhsNoteIdeaRequestSchema = z.object({
  ideaText: z.string(),
  images: z.array(XhsImageInputSchema),
})
export type XhsNoteIdeaRequest = z.infer<typeof XhsNoteIdeaRequestSchema>

// ============ Phase 1: Visual Analysis ============

export const XhsImageVisualAnalysisSchema = z.object({
  imageId: z.string().describe('图片唯一标识'),
  fileName: z.string().describe('图片文件名'),
  subjectDescription: z.string().describe('主体内容客观描述'),
  atmosphereVibe: z.string().describe('情绪/氛围描述'),
  visualDetails: z
    .array(z.string())
    .min(3)
    .describe('至少3个容易被忽略但重要的视觉细节'),
  imageQualityScore: z.string().describe('质量评价(1-10分)'),
  highlightFeature: z.string().describe('视觉锚点/hook元素'),
})
export type XhsImageVisualAnalysis = z.infer<
  typeof XhsImageVisualAnalysisSchema
>

export const XhsVisualBatchReportSchema = z.object({
  userRawIntent: z.string(),
  imagesVisual: z.array(XhsImageVisualAnalysisSchema),
  summary: z.string(),
})
export type XhsVisualBatchReport = z.infer<typeof XhsVisualBatchReportSchema>

// ============ Phase 2: Image Editing ============

export const XhsImageEditPlanSchema = z.object({
  imageId: z.string(),
  fileName: z.string(),
  overallEditStrategy: z.string(),
  cropSuggestion: z.string(),
  lightColorAdjustment: z.string(),
  filterSuggestion: z.string(),
  textOverlaySuggestion: z.string(),
  beautyAdjustmentSuggestion: z.string(),
  isRecommendedAsCover: z.boolean(),
  riskAndPitfallNotes: z.string(),
})
export type XhsImageEditPlan = z.infer<typeof XhsImageEditPlanSchema>

export const XhsImageEditBatchReportSchema = z.object({
  imagesEditPlan: z.array(XhsImageEditPlanSchema),
  summary: z.string(),
})
export type XhsImageEditBatchReport = z.infer<
  typeof XhsImageEditBatchReportSchema
>

// ============ Phase 3: Content Creation ============

export const XhsContentStrategyBriefSchema = z.object({
  inputEvaluation: z.string(),
  targetAudiencePersona: z.string(),
  corePainPoint: z.string(),
  suggestedTitle: z.string(),
  contentOutline: z.array(z.string()),
  engagementStrategy: z.string(),
  retentionStrategy: z.string(),
  seoKeywords: z.array(z.string()).min(3),
})
export type XhsContentStrategyBrief = z.infer<
  typeof XhsContentStrategyBriefSchema
>

export const XhsCopywritingOutputSchema = z.object({
  title: z.string().describe('标题（含emoji）'),
  content: z.string().describe('完整笔记内容'),
  pictureOrder: z.array(z.string()).describe('图片顺序（image_id列表）'),
  highlightHooks: z.array(z.string()).describe('关键hook句子'),
})
export type XhsCopywritingOutput = z.infer<typeof XhsCopywritingOutputSchema>

export const XhsSEOOptimizedNoteSchema = z.object({
  optimizationSummary: z.string(),
  optimizedTitle: z.string(),
  optimizedContent: z.string(),
  optimizedPictureOrder: z.array(z.string()),
  tags: z.array(z.string()).min(5).max(8),
})
export type XhsSEOOptimizedNote = z.infer<typeof XhsSEOOptimizedNoteSchema>

// ============ Final Report ============

export const XhsImageWithPlansSchema = z.object({
  imageId: z.string(),
  fileName: z.string(),
  analysis: XhsImageVisualAnalysisSchema,
  editPlan: XhsImageEditPlanSchema,
})
export type XhsImageWithPlans = z.infer<typeof XhsImageWithPlansSchema>

export const XhsNoteFinalReportSchema = z.object({
  ideaText: z.string(),
  visualBatchReport: XhsVisualBatchReportSchema,
  editBatchReport: XhsImageEditBatchReportSchema,
  strategyBrief: XhsContentStrategyBriefSchema,
  copywriting: XhsCopywritingOutputSchema,
  seoNote: XhsSEOOptimizedNoteSchema,
  imagesWithPlans: z.array(XhsImageWithPlansSchema),
})
export type XhsNoteFinalReport = z.infer<typeof XhsNoteFinalReportSchema>

// ============ Generic Response ============

export const ApiResponseSchema = <T extends z.ZodType>(dataSchema: T) =>
  z.object({
    code: z.number(),
    message: z.string(),
    data: dataSchema.nullable(),
    requestId: z.string(),
  })

export type ApiResponse<T> = {
  code: number
  message: string
  data: T | null
  requestId: string
}

export const ErrorDetailSchema = z.object({
  field: z.string().optional(),
  message: z.string(),
})
export type ErrorDetail = z.infer<typeof ErrorDetailSchema>
