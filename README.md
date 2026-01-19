# Chat AI Builder 🤖

A complete MVP for a chat-driven coding agent that builds features through conversation. Send a Telegram message describing what you want, and an AI agent will implement it, create a PR, and deploy a preview.

![Architecture](docs/architecture-diagram.svg)

## Features

- 💬 **Telegram Bot**: Send commands to trigger feature development
- 🤖 **AI Coding Agent**: Automatically implements features based on descriptions
- 🔄 **GitHub Actions Integration**: Runs agent in CI, creates PRs automatically
- 🌐 **Preview Deployments**: Every PR gets a preview URL
- 📸 **Automated Screenshots**: Playwright captures screenshots for review
- 🚀 **Staging Deployment**: Merge to staging → automatic deployment

## Quick Start

### Prerequisites

- Node.js 20+
- A Telegram Bot Token (from [@BotFather](https://t.me/botfather))
- A GitHub repository with Actions enabled
- Optional: Cloudflare Pages, Vercel, or Netlify account for deployments

### 1. Clone and Install

```bash
git clone https://github.com/YOUR_USERNAME/mobile-chat-ai-builder.git
cd mobile-chat-ai-builder
npm install
```

### 2. Configure Environment

Copy the example environment file and fill in your values:

```bash
cp services/orchestrator/.env.example services/orchestrator/.env
```

Required environment variables:

| Variable | Description |
|----------|-------------|
| `TELEGRAM_BOT_TOKEN` | Bot token from BotFather |
| `TELEGRAM_ALLOWED_USER_IDS` | Comma-separated list of allowed Telegram user IDs |
| `GITHUB_REPO` | Repository in format `owner/repo` |
| `GITHUB_TOKEN` | Personal access token or GitHub App token |

### 3. Run Locally

Start the demo app:

```bash
npm run dev
```

Start the orchestrator (in another terminal):

```bash
npm run dev:orchestrator
```

### 4. Test the Bot

1. Open Telegram and find your bot
2. Send `/help` to see available commands
3. Send `/new Add a greeting button to the homepage`
4. The bot will trigger a GitHub Actions workflow

## Project Structure

```
mobile-chat-ai-builder/
├── app/                          # Demo Vite React app
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── pages/               # Page components
│   │   └── main.tsx             # Entry point
│   └── package.json
├── services/
│   ├── orchestrator/            # Telegram bot & webhook service
│   │   ├── src/
│   │   │   ├── telegram/        # Telegram bot handlers
│   │   │   ├── github/          # GitHub API integration
│   │   │   ├── providers/       # Speech-to-text providers
│   │   │   └── routes/          # HTTP routes
│   │   └── package.json
│   └── agent/                   # AI coding agent
│       ├── src/
│       │   ├── providers/       # LLM providers
│       │   ├── task/            # Task parsing
│       │   └── changes/         # File change application
│       └── package.json
├── .github/workflows/           # GitHub Actions
│   ├── agent-run.yml            # Triggered by bot, creates PR
│   ├── pr-checks.yml            # Runs on PR, deploys preview
│   └── deploy-staging.yml       # Deploys to staging on merge
├── tests/                       # Playwright tests
├── docs/                        # Documentation
└── package.json                 # Root workspace config
```

## Telegram Commands

| Command | Description |
|---------|-------------|
| `/new <description>` | Create a new feature |
| `/status` | Check workflow status and open PRs |
| `/help` | Show help message |

### Voice Notes

Send a voice message and the bot will transcribe it (requires STT provider configuration).

## Workflows

### Agent Run (`agent-run.yml`)

Triggered by:
- `repository_dispatch` event from orchestrator
- Manual `workflow_dispatch`

What it does:
1. Checks out repository
2. Creates task specification file
3. Runs AI agent to generate changes
4. Commits and pushes to new branch
5. Creates Pull Request
6. Notifies Telegram

### PR Checks (`pr-checks.yml`)

Triggered on:
- Pull request to `staging` or `main`

What it does:
1. Runs linting and type checking
2. Builds the app
3. Deploys preview (if configured)
4. Captures Playwright screenshots
5. Comments on PR with preview URL

### Deploy Staging (`deploy-staging.yml`)

Triggered on:
- Push to `staging` branch

What it does:
1. Builds production bundle
2. Deploys to staging environment
3. Runs smoke tests
4. Captures screenshots
5. Notifies Telegram

## Configuration

### GitHub Repository Secrets

| Secret | Required | Description |
|--------|----------|-------------|
| `TELEGRAM_BOT_TOKEN` | Yes | For staging notifications |
| `ORCHESTRATOR_URL` | No | URL to your orchestrator for callbacks |
| `CLOUDFLARE_API_TOKEN` | No | For Cloudflare Pages deployments |
| `CLOUDFLARE_ACCOUNT_ID` | No | Cloudflare account ID |
| `VERCEL_TOKEN` | No | For Vercel deployments |
| `NETLIFY_AUTH_TOKEN` | No | For Netlify deployments |

### GitHub Repository Variables

| Variable | Description |
|----------|-------------|
| `DEPLOY_PROVIDER` | `cloudflare`, `vercel`, or `netlify` |
| `CLOUDFLARE_PROJECT_NAME` | Cloudflare Pages project name |
| `TELEGRAM_CHAT_ID` | Chat ID for staging notifications |

### Recommended Branch Protection

For the `staging` branch:
- ✅ Require pull request before merging
- ✅ Require status checks to pass
- ✅ Require branches to be up to date

## Adding a Real LLM Provider

The agent uses a pluggable LLM provider interface. To add Claude or OpenAI:

1. Create a new provider in `services/agent/src/providers/`
2. Implement the `LLMProvider` interface
3. Add to the switch statement in `index.ts`

Example:

```typescript
// services/agent/src/providers/claude.ts
import Anthropic from '@anthropic-ai/sdk';
import type { LLMProvider, CompletionRequest, CompletionResponse } from './index.js';

export class ClaudeLLMProvider implements LLMProvider {
  name = 'claude';
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async complete(request: CompletionRequest): Promise<CompletionResponse> {
    const response = await this.client.messages.create({
      model: 'claude-3-opus-20240229',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: this.buildPrompt(request),
        },
      ],
    });
    
    return this.parseResponse(response);
  }
  
  // ... implementation
}
```

## Adding WhatsApp Support

The orchestrator is structured to support multiple chat providers. To add WhatsApp:

1. Create handlers in `services/orchestrator/src/whatsapp/`
2. Implement the same command structure as Telegram
3. Add routes for WhatsApp webhooks

## Development

### Run Tests

```bash
npm test
```

### Run Linting

```bash
npm run lint
```

### Run Type Checking

```bash
npm run typecheck
```

### Run Playwright Tests Locally

```bash
# Build and preview the app
npm run build --workspace=app
npm run preview --workspace=app

# In another terminal
npx playwright test
```

## Security Considerations

- **User Allowlist**: Only configured Telegram user IDs can use the bot
- **Optional PIN**: Configure `TELEGRAM_ADMIN_PIN` for dangerous operations
- **Least Privilege**: Use fine-grained PATs or GitHub App tokens
- **Branch Protection**: Agent cannot push to protected branches
- **PR Review**: All changes go through PR review process

See [Security Documentation](docs/architecture.md#security-model) for more details.

## Troubleshooting

See the [Runbook](docs/runbook.md) for common issues and solutions.

## License

MIT

