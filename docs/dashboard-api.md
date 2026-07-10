# Dashboard And API

Start both from a project root:

```bash
tokenpilot serve
```

Defaults:

- API: `http://localhost:4317`
- dashboard: `http://localhost:3000`

## Dashboard

The dashboard is for reviewing what TokenPilot did:

- recent runs
- route decisions
- selected files
- memory entries
- provider status
- estimated context savings

## API

Useful local endpoints:

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Service status |
| `GET /api/scan` | Current repo scan |
| `POST /api/ask` | Answer a project question |
| `POST /api/prepare` | Prepare a task brief |
| `GET /api/runs` | List run history |
| `GET /api/memory` | List memory |
| `GET /api/providers` | Provider status |

Example:

```bash
curl -X POST http://localhost:4317/api/prepare \
  -H "content-type: application/json" \
  -d '{"task":"Add rate limiting to login routes"}'
```
