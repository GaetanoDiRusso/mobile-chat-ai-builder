# Architecture

This document describes the architecture, data flow, and security model of the Chat AI Builder system.

## Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│  ┌──────────┐     ┌───────────────┐     ┌─────────────┐                    │
│  │ Telegram │────▶│  Orchestrator │────▶│   GitHub    │                    │
│  │   Bot    │◀────│   (Fastify)   │◀────│   Actions   │                    │
│  └──────────┘     └───────────────┘     └─────────────┘                    │
│       │                   │                    │                           │
│       │                   │                    ▼                           │
│       │                   │            ┌─────────────┐                     │
│       │                   │            │  AI Agent   │                     │
│       │                   │            │  (in GHA)   │                     │
│       │                   │            └─────────────┘                     │
│       │                   │                    │                           │
│       │                   │                    ▼                           │
│       │                   │            ┌─────────────┐     ┌────────────┐  │
│       │                   │            │ Pull Request│────▶│  Preview   │  │
│       │                   │            └─────────────┘     │ Deployment │  │
│       │                   │                    │           └────────────┘  │
│       │                   │                    ▼                           │
│       │                   │            ┌─────────────┐     ┌────────────┐  │
│       │                   │            │   Staging   │────▶│  Staging   │  │
│       │                   │            │   Branch    │     │ Deployment │  │
│       └───────────────────┴────────────┴─────────────┘     └────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Components

### 1. Telegram Bot

**Location**: `services/orchestrator/src/telegram/`

The entry point for user interactions. Users send commands like `/new` to request features.

**Responsibilities**:
- Receive and validate user commands
- Authenticate users via allowlist
- Trigger GitHub workflows
- Send status updates back to users

**Commands**:
| Command | Handler | Description |
|---------|---------|-------------|
| `/new` | `commands/new.ts` | Create new feature |
| `/status` | `commands/status.ts` | Check system status |
| `/help` | `commands/help.ts` | Show help |

**Voice Support**: Voice messages are transcribed using the configured STT provider.

### 2. Orchestrator Service

**Location**: `services/orchestrator/`

A Fastify server that bridges Telegram and GitHub.

**API Endpoints**:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/callback/agent` | POST | Receive agent callbacks |
| `/api/webhook/github` | POST | Receive GitHub webhooks |
| `/telegram-webhook/*` | POST | Telegram webhook (production) |

**Key Files**:
- `src/index.ts` - Server entry point
- `src/config.ts` - Environment configuration
- `src/github/dispatch.ts` - Trigger workflows
- `src/github/api.ts` - GitHub API client

### 3. AI Agent

**Location**: `services/agent/`

A CLI tool that runs inside GitHub Actions to implement features.

**Execution Flow**:
1. Parse task specification from `task.md`
2. Load appropriate LLM provider
3. Generate implementation plan
4. Apply file changes
5. Report results

**LLM Provider Interface**:
```typescript
interface LLMProvider {
  name: string;
  complete(request: CompletionRequest): Promise<CompletionResponse>;
}

interface CompletionRequest {
  task: Task;
  context: {
    projectType: string;
    existingFiles: string[];
  };
}

interface CompletionResponse {
  changes: FileChange[];
  summary: string;
}
```

**Available Providers**:
- `mock` - Returns pre-defined changes (for testing)
- `claude` - Anthropic Claude (TODO)
- `openai` - OpenAI GPT-4 (TODO)

### 4. GitHub Actions Workflows

**Location**: `.github/workflows/`

#### `agent-run.yml`
- **Trigger**: `repository_dispatch` or `workflow_dispatch`
- **Purpose**: Run the AI agent and create a PR
- **Steps**:
  1. Extract inputs from dispatch event
  2. Install dependencies
  3. Create task specification
  4. Create feature branch
  5. Run agent
  6. Run checks (lint, typecheck, build)
  7. Commit and push
  8. Create PR
  9. Notify orchestrator

#### `pr-checks.yml`
- **Trigger**: Pull request to `staging` or `main`
- **Purpose**: Validate changes and deploy preview
- **Jobs**:
  - `lint-and-typecheck` - Code quality
  - `build` - Build the app
  - `deploy-preview` - Deploy to preview URL
  - `screenshots` - Capture Playwright screenshots
  - `notify-telegram` - Send notifications

#### `deploy-staging.yml`
- **Trigger**: Push to `staging` branch
- **Purpose**: Deploy to staging environment
- **Jobs**:
  - `build` - Build production bundle
  - `deploy` - Deploy to staging
  - `smoke-tests` - Run Playwright tests
  - `notify` - Send Telegram notification

### 5. Demo App

**Location**: `app/`

A Vite React application with example pages.

**Pages**:
- `/` - Homepage with feature showcase
- `/build-info` - Build information and version
- `/health` - Health check status

**Tech Stack**:
- React 18
- React Router 6
- CSS Modules
- Vite 5

## Data Flow

### 1. Feature Request Flow

```
User                    Telegram                Orchestrator              GitHub
  │                         │                        │                       │
  │  /new Add feature X     │                        │                       │
  │────────────────────────▶│                        │                       │
  │                         │   HTTP (webhook)       │                       │
  │                         │───────────────────────▶│                       │
  │                         │                        │                       │
  │                         │                        │  repository_dispatch  │
  │                         │                        │──────────────────────▶│
  │                         │                        │                       │
  │                         │◀───────────────────────│                       │
  │  ⏳ Starting agent...   │                        │                       │
  │◀────────────────────────│                        │                       │
  │                         │                        │                       │
  │                         │                        │    GitHub Actions     │
  │                         │                        │      runs agent       │
  │                         │                        │         ...           │
  │                         │                        │                       │
  │                         │                        │◀──────────────────────│
  │                         │   /api/callback/agent  │    PR created         │
  │                         │◀───────────────────────│                       │
  │  ✅ PR Created! #123    │                        │                       │
  │◀────────────────────────│                        │                       │
```

### 2. PR Check Flow

```
GitHub                    Workflow                 Deploy Provider          Telegram
  │                          │                           │                      │
  │  PR opened/updated       │                           │                      │
  │─────────────────────────▶│                           │                      │
  │                          │                           │                      │
  │                          │  Build app                │                      │
  │                          │  Run tests                │                      │
  │                          │                           │                      │
  │                          │  Deploy preview           │                      │
  │                          │──────────────────────────▶│                      │
  │                          │◀──────────────────────────│                      │
  │                          │  preview URL              │                      │
  │                          │                           │                      │
  │  Comment on PR           │                           │                      │
  │◀─────────────────────────│                           │                      │
  │                          │                           │                      │
  │                          │  Send notification        │                      │
  │                          │─────────────────────────────────────────────────▶│
```

### 3. Staging Deploy Flow

```
GitHub                    Workflow                 Staging                  Telegram
  │                          │                        │                        │
  │  Push to staging         │                        │                        │
  │─────────────────────────▶│                        │                        │
  │                          │                        │                        │
  │                          │  Build app             │                        │
  │                          │  Deploy to staging     │                        │
  │                          │───────────────────────▶│                        │
  │                          │                        │                        │
  │                          │  Run smoke tests       │                        │
  │                          │───────────────────────▶│                        │
  │                          │◀───────────────────────│                        │
  │                          │                        │                        │
  │                          │  Send summary          │                        │
  │                          │───────────────────────────────────────────────▶│
```

## Security Model

### Authentication

#### Telegram
- **User Allowlist**: Only users with IDs in `TELEGRAM_ALLOWED_USER_IDS` can interact
- **Optional PIN**: `TELEGRAM_ADMIN_PIN` for sensitive operations

#### GitHub
- **Token Types**:
  - Fine-grained PAT (recommended for personal repos)
  - GitHub App installation token (recommended for organization repos)
- **Permissions Required**:
  - `contents: write` - Create branches and commits
  - `pull-requests: write` - Create and manage PRs
  - `actions: read` - Read workflow status

### Authorization

#### Branch Protection
- Agent creates PRs targeting `staging` only
- Cannot push directly to `main` or `staging`
- All changes require PR review

#### Workflow Permissions
- Workflows run with minimal required permissions
- Secrets are not exposed to PRs from forks

### Data Security

#### Secrets Management
- All secrets stored in GitHub Actions secrets
- Environment-specific variables in GitHub Variables
- No secrets in code or logs

#### Network Security
- Orchestrator can be deployed behind authentication proxy
- Telegram webhook uses secret token in URL
- GitHub webhooks can be verified via HMAC signature

### Recommendations

1. **Use Fine-Grained PATs**: Limit token to only this repository
2. **Enable Branch Protection**: Require PR review for staging/main
3. **Monitor Workflow Runs**: Review agent-generated changes
4. **Rotate Tokens**: Regularly rotate GITHUB_TOKEN and bot tokens
5. **Audit Logs**: Enable GitHub audit logs for the organization

## Deployment Options

### Orchestrator Deployment

| Platform | Configuration |
|----------|---------------|
| Railway | Use `railway.toml` or Procfile |
| Fly.io | Use `fly.toml` |
| Render | Use `render.yaml` |
| AWS Lambda | Wrap Fastify with `@fastify/aws-lambda` |
| Docker | Use included Dockerfile |

### Demo App Deployment

| Platform | Configuration |
|----------|---------------|
| Cloudflare Pages | Set `DEPLOY_PROVIDER=cloudflare` |
| Vercel | Set `DEPLOY_PROVIDER=vercel` |
| Netlify | Set `DEPLOY_PROVIDER=netlify` |

## Extensibility

### Adding Chat Providers

1. Create handler directory (e.g., `src/whatsapp/`)
2. Implement message parsing and command handling
3. Add webhook routes
4. Update config schema

### Adding LLM Providers

1. Create provider file (e.g., `providers/claude.ts`)
2. Implement `LLMProvider` interface
3. Add to provider factory in `index.ts`
4. Add required environment variables

### Adding Deployment Providers

1. Add deployment step to workflows
2. Configure secrets and variables
3. Update URL extraction logic

## Performance Considerations

- **Workflow Concurrency**: Limit concurrent agent runs to prevent conflicts
- **Build Caching**: Use npm cache in workflows
- **Artifact Retention**: Screenshots kept for 30 days
- **Preview Cleanup**: Configure provider to clean up old previews

