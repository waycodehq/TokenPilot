# MCP Integration

TokenPilot ships an MCP server so coding agents can request repo context by tool call.

Install:

```bash
npm install -g @waycode/tokenpilot-mcp
```

Example MCP config:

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

Exposed tools:

- `tokenpilot_scan_repo`
- `tokenpilot_answer_project_question`
- `tokenpilot_prepare_task`
- `tokenpilot_search_memory`
- `tokenpilot_write_memory`
- `tokenpilot_get_rules`

## Agent Prompt Example

```txt
Use TokenPilot to prepare context for:
"Add rate limiting to login routes"

Then implement using the selected files and run the relevant tests.
```

The agent asks TokenPilot for focused context instead of reading the whole project first.
