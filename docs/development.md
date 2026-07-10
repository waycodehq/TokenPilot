# Development

TokenPilot is a pnpm workspace.

## Setup

```bash
pnpm install
pnpm build:ordered
pnpm test
```

## Packages

- `packages/core`: repo scan, classification, routing, briefs
- `packages/config`: project config and environment helpers
- `packages/memory`: local memory and run history
- `packages/providers`: model provider adapters
- `apps/cli`: `tokenpilot` command
- `apps/api`: local HTTP API
- `apps/web`: dashboard
- `apps/mcp`: MCP server

## Publishing

The public CLI package is:

```bash
npm install -g @waycode/tokenpilot
```

Internal packages are published under `@waycode/tokenpilot-*` so the CLI can resolve its production dependencies from npm.

Before publishing:

```bash
pnpm build:ordered
pnpm test
```
