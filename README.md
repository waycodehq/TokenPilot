# TokenPilot

TokenPilot is a small local tool for people who use AI coding agents a lot.

Instead of throwing the whole repo at a paid model, it checks the project first, finds the useful files, and gives the agent a cleaner brief to work with. Less random context, less token waste, faster starts.

Built by Waycode Labs for AMD AI Act 2 on lablab.ai.

## Run

```bash
pnpm install
pnpm build
pnpm --filter @tokenpilot/web dev
```

The app opens at:

```txt
http://localhost:3000
```

## License

MIT
