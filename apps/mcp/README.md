# @waycode/tokenpilot-mcp

MCP server for TokenPilot.

Use it with MCP-compatible coding agents so the agent can ask TokenPilot for repo scans, compact task briefs, memory, and rules before implementing.

## Install

```bash
npm install -g @waycode/tokenpilot-mcp
```

## MCP Config

```json
{
  "mcpServers": {
    "tokenpilot": {
      "command": "tokenpilot-mcp",
      "args": []
    }
  }
}
```

## License

MIT
