# Providers

TokenPilot is local-first. Provider calls are optional.

Supported provider families:

- Ollama
- OpenAI
- Anthropic
- AMD / Fireworks
- OpenAI-compatible chat endpoints

Provider calls stay off unless enabled in `.tokenpilot/config.json`.

## Fireworks / AMD Example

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

Run:

```bash
export FIREWORKS_API_KEY="..."
tokenpilot providers list
tokenpilot providers test amd --live
tokenpilot mode safe
tokenpilot prepare "Plan a risky auth refactor" --live-provider
```

Use a model your provider account can access. Model availability changes by account and region.
