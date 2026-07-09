export type MemoryType = "project_fact" | "task_summary" | "decision" | "file_map" | "implementation_note"

export interface MemoryItem {
  id: string
  type: MemoryType
  title: string
  summary: string
  evidencePaths: string[]
  tags: string[]
  confidence: number
  createdAt: string
  updatedAt: string
}
