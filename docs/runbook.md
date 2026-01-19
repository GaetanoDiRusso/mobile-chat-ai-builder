# Runbook

This document provides troubleshooting guidance for common issues with the Chat AI Builder system.

## Table of Contents

1. [Telegram Bot Issues](#telegram-bot-issues)
2. [Orchestrator Issues](#orchestrator-issues)
3. [GitHub Actions Issues](#github-actions-issues)
4. [Agent Issues](#agent-issues)
5. [Deployment Issues](#deployment-issues)
6. [Preview Issues](#preview-issues)

---

## Telegram Bot Issues

### Bot not responding to commands

**Symptoms**:
- Messages to bot show double checkmarks but no response
- No errors in orchestrator logs

**Possible Causes & Solutions**:

1. **User not in allowlist**
   ```bash
   # Check your Telegram user ID
   # Send /start to @userinfobot
   
   # Add your ID to .env
   TELEGRAM_ALLOWED_USER_IDS=123456789
   ```

2. **Bot token invalid**
   ```bash
   # Test token with curl
   curl "https://api.telegram.org/bot<YOUR_TOKEN>/getMe"
   
   # Should return bot info, not error
   ```

3. **Polling not started (local dev)**
   ```bash
   # Check orchestrator logs for "Telegram bot started in polling mode"
   npm run dev:orchestrator
   ```

4. **Webhook misconfigured (production)**
   ```bash
   # Check current webhook
   curl "https://api.telegram.org/bot<TOKEN>/getWebhookInfo"
   
   # Delete webhook to use polling
   curl "https://api.telegram.org/bot<TOKEN>/deleteWebhook"
   ```

### Bot responds with "You are not authorized"

**Solution**: Add your Telegram user ID to `TELEGRAM_ALLOWED_USER_IDS`

```bash
# Find your user ID
# 1. Send any message to @userinfobot on Telegram
# 2. Copy the "Id" value

# Update environment
TELEGRAM_ALLOWED_USER_IDS=123456789,987654321
```

### Voice messages not transcribed

**Symptoms**: Bot says "Could not transcribe"

**Solutions**:

1. **Check STT provider configuration**
   ```bash
   # Default is mock provider
   STT_PROVIDER=mock
   
   # For real transcription, configure:
   STT_PROVIDER=whisper
   OPENAI_API_KEY=sk-...
   ```

2. **Mock provider is intentional for testing**
   - The mock provider returns random sample transcriptions
   - Implement a real provider for production use

---

## Orchestrator Issues

### Server fails to start

**Symptoms**: Error during `npm run dev:orchestrator`

**Common Errors**:

1. **Missing environment variables**
   ```
   Configuration errors: [ 'TELEGRAM_BOT_TOKEN: Required' ]
   ```
   
   **Solution**: Copy and fill `.env.example`
   ```bash
   cp services/orchestrator/.env.example services/orchestrator/.env
   # Edit .env with your values
   ```

2. **Port already in use**
   ```
   Error: listen EADDRINUSE: address already in use :::3001
   ```
   
   **Solution**: Change port or kill existing process
   ```bash
   # Option 1: Use different port
   PORT=3002 npm run dev:orchestrator
   
   # Option 2: Kill existing process
   lsof -i :3001
   kill -9 <PID>
   ```

3. **Invalid GITHUB_REPO format**
   ```
   GITHUB_REPO must be in format owner/repo
   ```
   
   **Solution**: Use correct format
   ```bash
   GITHUB_REPO=yourusername/mobile-chat-ai-builder
   ```

### Webhook callbacks not received

**Symptoms**: Bot triggers workflow but never receives updates

**Solutions**:

1. **Verify orchestrator is publicly accessible**
   - Use ngrok for local development
   - Ensure firewall allows incoming connections

2. **Check ORCHESTRATOR_URL secret in GitHub**
   ```bash
   # Should be your public URL
   ORCHESTRATOR_URL=https://your-domain.com
   # or
   ORCHESTRATOR_URL=https://abc123.ngrok.io
   ```

3. **Check workflow is calling callback**
   - Review workflow logs in GitHub Actions
   - Look for "Notify orchestrator" step

---

## GitHub Actions Issues

### Workflow not triggered

**Symptoms**: `/new` command acknowledged but no workflow runs

**Possible Causes**:

1. **GitHub token insufficient permissions**
   ```bash
   # Token needs repo scope for dispatch
   # Create new PAT with:
   # - repo (Full control of private repositories)
   # - workflow (Update GitHub Action workflows)
   ```

2. **Repository dispatch not enabled**
   - Check repository settings
   - Ensure Actions are enabled

3. **Event type mismatch**
   ```yaml
   # Workflow expects:
   on:
     repository_dispatch:
       types: [agent-task]
   
   # Dispatch must send:
   event_type: 'agent-task'
   ```

**Debug Steps**:
```bash
# Test dispatch manually
curl -X POST \
  -H "Authorization: token YOUR_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/repos/OWNER/REPO/dispatches \
  -d '{"event_type":"agent-task","client_payload":{"task_description":"test"}}'
```

### Workflow fails at checkout

**Error**: `Permission denied` or `Authentication failed`

**Solutions**:

1. **Check GITHUB_TOKEN permissions**
   ```yaml
   permissions:
     contents: write
     pull-requests: write
   ```

2. **For private repos, ensure token has access**
   - Fine-grained PAT: Repository access must include this repo
   - Classic PAT: Must have `repo` scope

### PR creation fails

**Error**: `gh: command not found` or `pull request create failed`

**Solutions**:

1. **gh CLI is pre-installed on ubuntu-latest**
   - If using custom runner, install gh CLI

2. **Authentication issue**
   ```yaml
   env:
     GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
   ```

3. **Branch protection blocks push**
   - Ensure workflow has permission to push to AI branches
   - Pattern: `ai/*` branches should not be protected

---

## Agent Issues

### Agent produces no changes

**Symptoms**: Workflow completes but "No changes to commit"

**Causes & Solutions**:

1. **Mock provider limitations**
   - Mock provider only recognizes certain keywords
   - Try: "health", "counter", "button", "dark mode"
   
   ```bash
   /new Add a health status page
   /new Create a counter component
   ```

2. **Task description too vague**
   - Be specific about what to create
   - Include file paths if known

3. **Files already exist**
   - Mock provider won't overwrite existing files
   - Check if component already exists

### Agent crashes

**Error**: Stack trace in workflow logs

**Debug Steps**:

1. **Run agent locally**
   ```bash
   # Create a test task
   cat > .agent/task.md << 'EOF'
   # Test Task
   
   ## Description
   Add a test component
   EOF
   
   # Run agent
   cd services/agent
   npm run dev -- run --task ../../.agent/task.md --output ../.. --dry-run
   ```

2. **Check for TypeScript errors**
   ```bash
   npm run typecheck --workspace=services/agent
   ```

---

## Deployment Issues

### Preview deployment fails

**Symptoms**: "Deploy Preview" job fails or skipped

**Solutions by Provider**:

#### Cloudflare Pages

1. **Check secrets are set**
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   
2. **Check variables are set**
   - `CLOUDFLARE_PROJECT_NAME`

3. **Verify API token permissions**
   - Token needs: Cloudflare Pages: Edit

4. **Project must exist**
   ```bash
   # Create project first via Cloudflare Dashboard
   # or use wrangler CLI
   npx wrangler pages project create YOUR_PROJECT_NAME
   ```

#### Vercel

1. **Check secrets**
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`

2. **Link project**
   ```bash
   # In app directory
   npx vercel link
   ```

#### Netlify

1. **Check secrets**
   - `NETLIFY_AUTH_TOKEN`
   - `NETLIFY_SITE_ID`

2. **Get site ID**
   ```bash
   # From site settings > General > Site details
   ```

### Staging deployment fails

**Symptoms**: Deploy job fails after merge to staging

**Solutions**:

1. **Check deployment environment**
   - GitHub repo > Settings > Environments > staging
   - Ensure secrets are available to this environment

2. **Verify branch is protected correctly**
   - `staging` branch should exist
   - PR merges should work

3. **Check build output**
   - Ensure `app/dist` contains built files
   - Check for build errors in logs

---

## Preview Issues

### Preview URL not working

**Symptoms**: 404 or blank page at preview URL

**Solutions**:

1. **Wait for deployment**
   - Some providers take 1-2 minutes
   - Check deployment status in provider dashboard

2. **Check build output**
   - Verify `app/dist/index.html` exists
   - Check for build errors

3. **Base URL configuration**
   - If deploying to subpath, configure Vite:
   ```ts
   // vite.config.ts
   export default defineConfig({
     base: '/your-subpath/',
   })
   ```

### Screenshots not captured

**Symptoms**: Screenshot artifact is empty or missing

**Solutions**:

1. **Check Playwright installation**
   ```bash
   # Ensure chromium is installed
   npx playwright install chromium
   ```

2. **Verify preview server is running**
   - Check "Start preview server" step logs
   - Server should be at port 4173

3. **Check screenshot directory**
   ```bash
   # Screenshots go to playwright-screenshots/
   # Ensure directory is created
   mkdir -p playwright-screenshots
   ```

4. **Run locally to debug**
   ```bash
   npm run build --workspace=app
   npm run preview --workspace=app &
   sleep 5
   npx playwright test --project=screenshots
   ```

---

## General Debugging

### Enable debug logging

```bash
# Orchestrator
LOG_LEVEL=debug npm run dev:orchestrator

# Agent
LOG_LEVEL=debug npm run dev --workspace=services/agent -- run --task task.md
```

### Check service health

```bash
# Orchestrator health
curl http://localhost:3001/api/health

# Detailed health
curl http://localhost:3001/api/health/detailed
```

### View GitHub Actions logs

1. Go to repository on GitHub
2. Click "Actions" tab
3. Select failed workflow run
4. Click on failed job
5. Expand failed step

### Contact & Support

If you encounter an issue not covered here:

1. Check GitHub Issues for similar problems
2. Enable debug logging and capture output
3. Create a new issue with:
   - Error message
   - Steps to reproduce
   - Environment details (OS, Node version)
   - Relevant configuration (redact secrets)

