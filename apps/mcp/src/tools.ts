export const tokenPilotTools = [
  tool("tokenpilot_scan_repo", "Scan the local repository and return detected stack, important files, and route metadata.", { projectRoot: { type: "string" } }),
  tool("tokenpilot_answer_project_question", "Answer a repository question from local scan evidence.", { question: { type: "string" }, projectRoot: { type: "string" } }, ["question"]),
  tool("tokenpilot_prepare_task", "Prepare a compact implementation brief for a coding agent.", { task: { type: "string" }, projectRoot: { type: "string" } }, ["task"]),
  tool("tokenpilot_search_memory", "Search local TokenPilot memory.", { query: { type: "string" }, projectRoot: { type: "string" } }, ["query"]),
  tool("tokenpilot_write_memory", "Write a local TokenPilot memory item.", {
    title: { type: "string" },
    summary: { type: "string" },
    type: { type: "string" },
    tags: { type: "array", items: { type: "string" } },
    evidencePaths: { type: "array", items: { type: "string" } },
    projectRoot: { type: "string" },
  }, ["title", "summary"]),
  tool("tokenpilot_get_rules", "Return the active TokenPilot local rules and config.", { projectRoot: { type: "string" } }),
]

function tool(name: string, description: string, properties: Record<string, unknown>, required?: string[]) {
  return { name, description, inputSchema: { type: "object", properties, ...(required ? { required } : {}) } }
}
