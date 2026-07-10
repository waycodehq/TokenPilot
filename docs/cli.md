# CLI

Install:

```bash
npm install -g @waycode/tokenpilot
```

Common commands:

| Command | Purpose |
| --- | --- |
| `tokenpilot init` | Create `.tokenpilot/config.json` |
| `tokenpilot scan` | Scan the current repo |
| `tokenpilot ask "<question>"` | Answer from local repo evidence |
| `tokenpilot prepare "<task>"` | Build an agent-ready task brief |
| `tokenpilot compare "<task>"` | Estimate raw vs compressed context |
| `tokenpilot benchmark [file]` | Run a small benchmark task set |
| `tokenpilot mode [mode]` | Show or set routing mode |
| `tokenpilot memory list` | List local memory |
| `tokenpilot memory search "<query>"` | Search local memory |
| `tokenpilot memory write <title> <summary>` | Add a memory item |
| `tokenpilot providers list` | Show provider readiness |
| `tokenpilot providers test <name> --live` | Make a real provider test call |
| `tokenpilot serve` | Start the local API and dashboard |

## Modes

```bash
tokenpilot mode safe
tokenpilot mode balanced
tokenpilot mode aggressive
```

- `safe`: escalates more readily when confidence is low
- `balanced`: default mode
- `aggressive`: keeps more work local

## Example Workflow

```bash
tokenpilot init
tokenpilot scan
tokenpilot compare "Refactor billing webhook validation"
tokenpilot prepare "Refactor billing webhook validation"
```

Use the prepared brief as the context handoff to your coding agent.
