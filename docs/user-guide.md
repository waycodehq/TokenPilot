# User Guide

TokenPilot is meant to be run from the project you want an AI coding agent to understand.

## Install

```bash
npm install -g @waycode/tokenpilot
```

Check the binary:

```bash
tokenpilot --help
```

## First Run

```bash
cd path/to/your/project
tokenpilot init
tokenpilot scan
```

`init` creates `.tokenpilot/config.json`. `scan` reads the repo locally and reports the detected stack, important files, and ignored paths.

## Ask A Project Question

```bash
tokenpilot ask "What stack does this project use?"
```

TokenPilot answers from local evidence first. It should show the route it used and the files that support the answer.

## Prepare Context For An Agent

```bash
tokenpilot prepare "Add rate limiting to login routes"
```

The output is a compact implementation brief:

- task type
- detected stack
- route decision
- relevant files
- implementation plan
- estimated token savings

Give that brief to your coding agent instead of dumping the whole repository into the prompt.

## Compare Savings

```bash
tokenpilot compare "Add rate limiting to login routes"
```

This estimates raw context size versus the compressed TokenPilot brief. The numbers are estimates, not provider billing totals.

## Local Data

TokenPilot writes project-local state to `.tokenpilot/`:

- `config.json`
- `memory.json`
- `runs/*.json`

Keep this directory out of git unless you intentionally want to share local run history.
