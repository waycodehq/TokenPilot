# TokenPilot

TokenPilot is a local-first routing layer for AI coding agents.

It looks at your repo before a model does. It scans files, picks relevant context, decides whether a task can stay local, and only escalates to a model provider when that route makes sense.

The short version:

```txt
Task -> local scan -> route decision -> compact brief -> coding agent
```

This is not trying to be a magic agent. It is the boring layer that keeps agents from throwing your whole repo at a paid model every time.

Built by Waycode Labs for the AMD Developer Hackathon.

## What It Does

- scans a repo locally
- detects stack and important files
- answers simple repo questions from local evidence
- prepares compact implementation briefs
- estimates baseline vs compressed token usage
- stores local memory in `.tokenpilot/`
- exposes a CLI, API, dashboard, and MCP server
- can call Ollama locally or Fireworks/AMD remotely when enabled

## Quick Start

```bash
pnpm install
pnpm build

pnpm tokenpilot init
pnpm tokenpilot scan
pnpm tokenpilot ask "What stack does this project use?"
pnpm tokenpilot compare "Add rate limiting to login routes"
pnpm tokenpilot prepare "Add rate limiting to login routes"
```

Start the local API and dashboard:

```bash
pnpm tokenpilot serve
```

- API: `http://localhost:4317`
- Dashboard: `http://localhost:3000`

## CLI Commands

| Command | What it does |
| --- | --- |
| `tokenpilot init` | creates local `.tokenpilot/` config |
| `tokenpilot scan` | scans the repo and detects stack |
| `tokenpilot ask "<question>"` | answers from local repo evidence |
| `tokenpilot prepare "<task>"` | writes a compact implementation brief |
| `tokenpilot compare "<task>"` | compares raw context vs compressed brief |
| `tokenpilot benchmark [file]` | runs a small benchmark set |
| `tokenpilot mode [safe\|balanced\|aggressive]` | shows or changes routing mode |
| `tokenpilot memory list` | lists local memory |
| `tokenpilot memory search "<query>"` | searches local memory |
| `tokenpilot memory write <title> <summary>` | writes a memory item |
| `tokenpilot providers list` | shows configured model providers |
| `tokenpilot providers test <name> --live` | makes a real provider call |
| `tokenpilot serve` | starts API and dashboard |

## Routing Modes

TokenPilot has three modes:

- `safe`: higher confidence threshold, more willing to escalate remotely
- `balanced`: default path
- `aggressive`: keeps more work local

```bash
pnpm tokenpilot mode safe
pnpm tokenpilot mode balanced
pnpm tokenpilot mode aggressive
```

Safe mode is best for demos where you want to show a real remote escalation. Aggressive mode is best when you want minimum paid model usage.

## Providers

TokenPilot supports:

- Ollama
- OpenAI
- Anthropic
- AMD / Fireworks
- generic OpenAI-compatible endpoints

Provider calls are off unless enabled in `.tokenpilot/config.json`.

Example Fireworks/AMD config:

```json
{
  "remoteModel": {
    "enabled": true,
    "provider": "amd",
    "model": "accounts/fireworks/models/glm-5p1",
    "baseUrl": "https://api.fireworks.ai/inference/v1",
    "apiKeyEnv": "FIREWORKS_API_KEY"
  },
  "providers": {
    "amd": {
      "enabled": true,
      "provider": "amd",
      "model": "accounts/fireworks/models/glm-5p1",
      "baseUrl": "https://api.fireworks.ai/inference/v1",
      "apiKeyEnv": "FIREWORKS_API_KEY",
      "apiFormat": "openai-chat-completions"
    }
  },
  "privacy": {
    "allowRemoteRepoContext": true,
    "allowTelemetry": false
  }
}
```

Then:

```bash
export FIREWORKS_API_KEY="..."

pnpm tokenpilot providers list
pnpm tokenpilot providers test amd --live
pnpm tokenpilot mode safe
pnpm tokenpilot prepare "Plan a risky auth refactor across the app" --live-provider
```

Use a model your Fireworks account can access. The model above worked in local testing, but provider availability can change.

## MCP

TokenPilot can be used by MCP-compatible coding agents.

Example config:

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

## Local Data

TokenPilot writes local project state to `.tokenpilot/`:

- `config.json`
- `memory.json`
- `runs/*.json`

That directory is ignored by git. Do not commit it unless you intentionally want to publish local run history.

## Development

```bash
pnpm install
pnpm test
pnpm -r build
```

Pack the CLI/MCP packages:

```bash
pnpm --filter @tokenpilot/cli pack
pnpm --filter @tokenpilot/mcp pack
```

## How It Works

```txt
task
  -> memory lookup
  -> local repo scan
  -> task classification
  -> route decision
  -> rule answer / local model / remote model
  -> compact brief
  -> run report
```

Token savings are estimates based on prompt-size comparison. Actual provider token usage is not fully tracked yet.

## License

MIT
