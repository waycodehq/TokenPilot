import { Command } from "commander"
import { currentProjectRoot } from "@waycode/tokenpilot-config"
import { createMemoryItem, LocalJsonMemory, memoryPath } from "@waycode/tokenpilot-memory"
import { divider, printSection } from "../ui"

export function memoryCommand() {
  return new Command("memory")
    .description("Interact with local memory")
    .addCommand(new Command("list").description("List all memory items").action(async () => {
      const items = await new LocalJsonMemory(memoryPath(currentProjectRoot())).list()
      if (items.length === 0) return console.log("No memory items yet")
      printSection(`Memory (${items.length} items)`)
      for (const item of items) {
        console.log(`${item.id}  [${item.type}] ${item.title}`)
        console.log(`  confidence: ${Math.round(item.confidence * 100)}%  tags: ${item.tags.join(", ") || "none"}`)
      }
      console.log(divider())
    }))
    .addCommand(new Command("search").description("Search memory").argument("<query>", "search query").action(async (query: string) => {
      const items = await new LocalJsonMemory(memoryPath(currentProjectRoot())).search(query)
      if (items.length === 0) return console.log("No matching memory items")
      printSection(`Memory matches (${items.length})`)
      for (const item of items) {
        console.log(`${item.id}  ${item.title}`)
        console.log(`  ${item.summary}`)
        console.log(`  confidence: ${Math.round(item.confidence * 100)}%`)
      }
      console.log(divider())
    }))
    .addCommand(new Command("write").description("Write a memory item").argument("<title>").argument("<summary>").option("-t, --type <type>").option("--tags <tags>").action(async (title: string, summary: string, options: { type?: string; tags?: string }) => {
      const item = await new LocalJsonMemory(memoryPath(currentProjectRoot())).write(createMemoryItem({
        type: (options.type as any) ?? "implementation_note",
        title,
        summary,
        tags: options.tags?.split(",").map((t) => t.trim()).filter(Boolean) ?? [],
      }))
      console.log(`Memory written: ${item.id}`)
    }))
}
