#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js"
import { fileURLToPath } from "node:url"
import { callTokenPilotTool } from "./handler.js"
import { tokenPilotTools } from "./tools.js"

export { callTokenPilotTool, tokenPilotTools }

export function createTokenPilotServer(): Server {
  const server = new Server({ name: "tokenpilot", version: "0.1.0" }, { capabilities: { tools: {} } })
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: tokenPilotTools }))
  server.setRequestHandler(CallToolRequestSchema, async (request) =>
    callTokenPilotTool(request.params.name, (request.params.arguments ?? {}) as Record<string, unknown>),
  )
  return server
}

export async function runMcpServer() {
  const transport = new StdioServerTransport()
  await createTokenPilotServer().connect(transport)
  console.error("TokenPilot MCP server running on stdio")
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await runMcpServer()
}
