# TokenPilot

TokenPilot is a local-first context router for AI coding agents.

It scans a repository before the agent spends tokens, selects the files that matter, and returns a compact brief the agent can use to plan or implement work.

```txt
task -> repo scan -> route decision -> compact brief -> coding agent
```

TokenPilot is not another chat UI. It is the routing layer that sits before Codex, Claude, Cursor, or any MCP-compatible agent.

## Install

```bash
npm install -g @waycode/tokenpilot
```

Then run it inside a project:

```bash
tokenpilot init
tokenpilot scan
tokenpilot ask "What stack does this project use?"
tokenpilot compare "Add rate limiting to login routes"
tokenpilot prepare "Add rate limiting to login routes"
```

## What You Get

- local repository scan
- stack and file evidence
- compact implementation briefs
- estimated raw-context vs compressed-context savings
- local memory in `.tokenpilot/`
- CLI, dashboard, API, and MCP server
- optional provider calls for Ollama, OpenAI, Anthropic, AMD/Fireworks, and OpenAI-compatible endpoints

## Docs

- [User guide](docs/user-guide.md)
- [CLI commands](docs/cli.md)
- [Dashboard and API](docs/dashboard-api.md)
- [MCP integration](docs/mcp.md)
- [Provider setup](docs/providers.md)
- [Development](docs/development.md)

## Quick MCP Config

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

Install the MCP binary when your agent needs a separate command:

```bash
npm install -g @waycode/tokenpilot-mcp
```

## License

MIT
