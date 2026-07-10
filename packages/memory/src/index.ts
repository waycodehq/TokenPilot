import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import type { MemoryItem, MemoryType, RunReport } from "@waycode/tokenpilot-core"

export class LocalJsonMemory {
  constructor(private readonly filePath = join(resolve("."), ".tokenpilot", "memory.json")) {}

  ensure(): void {
    this.ensureFile()
  }

  async search(query: string): Promise<MemoryItem[]> {
    const normalized = query.toLowerCase()
    return this.list().then((items) =>
      items.filter((item) => {
        return [item.title, item.summary, ...item.tags, ...item.evidencePaths]
          .join(" ")
          .toLowerCase()
          .includes(normalized)
      }),
    )
  }

  async write(item: Omit<MemoryItem, "id" | "createdAt" | "updatedAt"> & Partial<MemoryItem>): Promise<MemoryItem> {
    const items = await this.list()
    const now = new Date().toISOString()
    const saved: MemoryItem = {
      id: item.id ?? `mem_${Date.now().toString(36)}`,
      type: item.type,
      title: item.title,
      summary: item.summary,
      evidencePaths: item.evidencePaths ?? [],
      tags: item.tags ?? [],
      confidence: item.confidence ?? 0.7,
      createdAt: item.createdAt ?? now,
      updatedAt: now,
    }

    const next = [saved, ...items.filter((existing) => existing.id !== saved.id)]
    this.save(next)
    return saved
  }

  async list(): Promise<MemoryItem[]> {
    if (!existsSync(this.filePath)) return []
    return JSON.parse(readFileSync(this.filePath, "utf8")) as MemoryItem[]
  }

  async delete(id: string): Promise<void> {
    const items = await this.list()
    this.save(items.filter((item) => item.id !== id))
  }

  private save(items: MemoryItem[]) {
    mkdirSync(dirname(this.filePath), { recursive: true })
    writeFileSync(this.filePath, `${JSON.stringify(items, null, 2)}\n`)
  }

  private ensureFile() {
    mkdirSync(dirname(this.filePath), { recursive: true })
    if (!existsSync(this.filePath)) writeFileSync(this.filePath, "[]\n")
  }
}

export class RunStore {
  constructor(private readonly runsDir = join(resolve("."), ".tokenpilot", "runs")) {}

  async write(report: RunReport): Promise<RunReport> {
    mkdirSync(this.runsDir, { recursive: true })
    writeFileSync(join(this.runsDir, `${report.runId}.json`), `${JSON.stringify(report, null, 2)}\n`)
    return report
  }

  async list(): Promise<RunReport[]> {
    if (!existsSync(this.runsDir)) return []

    return readdirSync(this.runsDir)
      .filter((file) => file.endsWith(".json"))
      .map((file) => JSON.parse(readFileSync(join(this.runsDir, file), "utf8")) as RunReport)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  async get(id: string): Promise<RunReport | undefined> {
    const path = join(this.runsDir, `${id}.json`)
    if (!existsSync(path)) return undefined
    return JSON.parse(readFileSync(path, "utf8")) as RunReport
  }

  async delete(id: string): Promise<void> {
    const path = join(this.runsDir, `${id}.json`)
    if (existsSync(path)) unlinkSync(path)
  }
}

export function memoryPath(projectRoot = "."): string {
  return join(resolve(projectRoot), ".tokenpilot", "memory.json")
}

export function runsPath(projectRoot = "."): string {
  return join(resolve(projectRoot), ".tokenpilot", "runs")
}

export function createMemoryItem(input: {
  type: MemoryType
  title: string
  summary: string
  evidencePaths?: string[]
  tags?: string[]
  confidence?: number
}): Omit<MemoryItem, "id" | "createdAt" | "updatedAt"> {
  return {
    type: input.type,
    title: input.title,
    summary: input.summary,
    evidencePaths: input.evidencePaths ?? [],
    tags: input.tags ?? [],
    confidence: input.confidence ?? 0.7,
  }
}
