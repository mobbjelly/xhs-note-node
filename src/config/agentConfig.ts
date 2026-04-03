import yaml from 'js-yaml'
import { readFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { z } from 'zod'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const AgentConfigSchema = z.record(
  z.object({
    role: z.string(),
    goal: z.string(),
    backstory: z.string(),
    verbose: z.boolean().optional(),
    allow_delegation: z.boolean().optional(),
  }),
)

const TaskConfigSchema = z.record(
  z.object({
    agent: z.string(),
    context: z.array(z.string()).optional(),
    description: z.string(),
    expected_output: z.string(),
  }),
)

export type AgentConfig = z.infer<typeof AgentConfigSchema>
export type TaskConfig = z.infer<typeof TaskConfigSchema>

function loadYamlFile<T>(filename: string, schema: z.Schema<T>): T {
  const filePath = path.resolve(__dirname, '../../config', filename)
  const content = readFileSync(filePath, 'utf8')
  const data = yaml.load(content)
  return schema.parse(data)
}

export const agentsConfig = loadYamlFile('agents.yaml', AgentConfigSchema)
export const tasksConfig = loadYamlFile('tasks.yaml', TaskConfigSchema)

export const agentSystemPrompts = {
  visualAnalyst: agentsConfig.xhs_visual_analyst.backstory,
  imageEditor: agentsConfig.xhs_image_editor.backstory,
  growthStrategist: agentsConfig.xhs_growth_strategist.backstory,
  contentWriter: agentsConfig.xhs_content_writer.backstory,
  seoExpert: agentsConfig.xhs_seo_expert.backstory,
}

export const taskDescriptions = {
  visualAnalysis: tasksConfig.task_visual_analysis.description,
  visualAnalysisSummary: tasksConfig.task_visual_analysis_summary.description,
  imageEditPlan: tasksConfig.task_image_edit_plan.description,
  imageEditPlanSummary: tasksConfig.task_image_edit_plan_summary.description,
  contentStrategy: tasksConfig.task_content_strategy.description,
  copywriting: tasksConfig.task_copywriting.description,
  seoOptimization: tasksConfig.task_seo_optimization.description,
}
