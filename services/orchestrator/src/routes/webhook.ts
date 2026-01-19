import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { z } from 'zod';
import { Telegraf } from 'telegraf';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';

// Schema for GitHub webhook payload (subset of fields we care about)
const githubWebhookSchema = z.object({
  action: z.string(),
  workflow_run: z.object({
    id: z.number(),
    name: z.string(),
    conclusion: z.string().nullable(),
    html_url: z.string(),
  }).optional(),
  pull_request: z.object({
    number: z.number(),
    title: z.string(),
    html_url: z.string(),
    state: z.string(),
    merged: z.boolean().optional(),
  }).optional(),
}).passthrough();

// Schema for callback from agent workflow
const agentCallbackSchema = z.object({
  type: z.enum(['pr_created', 'workflow_complete', 'error', 'preview_ready']),
  telegram_chat_id: z.string(),
  telegram_message_id: z.string().optional(),
  data: z.object({
    pr_number: z.number().optional(),
    pr_url: z.string().optional(),
    preview_url: z.string().optional(),
    screenshot_url: z.string().optional(),
    error_message: z.string().optional(),
    branch_name: z.string().optional(),
  }).optional(),
});

// Initialize bot for sending messages
let bot: Telegraf | null = null;
function getBot(): Telegraf {
  if (!bot) {
    bot = new Telegraf(config.TELEGRAM_BOT_TOKEN);
  }
  return bot;
}

export async function webhookRoutes(
  fastify: FastifyInstance,
  _options: FastifyPluginOptions
): Promise<void> {
  /**
   * Callback endpoint for agent workflow to notify Telegram
   * 
   * The agent workflow calls this endpoint when:
   * - PR is created
   * - Preview deployment is ready
   * - Workflow completes (success or failure)
   */
  fastify.post('/callback/agent', async (request, reply) => {
    try {
      const payload = agentCallbackSchema.parse(request.body);
      logger.info('Received agent callback:', payload);

      const telegram = getBot().telegram;
      const chatId = payload.telegram_chat_id;

      switch (payload.type) {
        case 'pr_created': {
          const prUrl = payload.data?.pr_url || 'N/A';
          const prNumber = payload.data?.pr_number || 'N/A';
          
          await telegram.sendMessage(
            chatId,
            `✅ **Pull Request Created!**\n\n` +
            `📋 PR #${prNumber}\n` +
            `🔗 ${prUrl}\n\n` +
            `⏳ Waiting for preview deployment...`,
            { parse_mode: 'Markdown' }
          );
          break;
        }

        case 'preview_ready': {
          const previewUrl = payload.data?.preview_url || 'N/A';
          const screenshotUrl = payload.data?.screenshot_url;
          
          let message = `🌐 **Preview Ready!**\n\n` +
            `🔗 Preview: ${previewUrl}\n`;
          
          if (screenshotUrl) {
            message += `📸 [View Screenshot](${screenshotUrl})\n`;
          }
          
          message += `\nReview the changes and merge when ready!`;
          
          await telegram.sendMessage(chatId, message, { parse_mode: 'Markdown' });
          break;
        }

        case 'workflow_complete': {
          await telegram.sendMessage(
            chatId,
            `✅ Agent workflow completed successfully!`,
            { parse_mode: 'Markdown' }
          );
          break;
        }

        case 'error': {
          const errorMessage = payload.data?.error_message || 'Unknown error';
          
          await telegram.sendMessage(
            chatId,
            `❌ **Agent Error**\n\n` +
            `${errorMessage}\n\n` +
            `Please check the workflow logs for details.`,
            { parse_mode: 'Markdown' }
          );
          break;
        }
      }

      return reply.send({ ok: true });
    } catch (error) {
      logger.error('Failed to process agent callback:', error);
      return reply.status(400).send({
        ok: false,
        error: error instanceof Error ? error.message : 'Invalid payload',
      });
    }
  });

  /**
   * GitHub webhook endpoint
   * 
   * Receives webhooks from GitHub for:
   * - Pull request events
   * - Workflow run events
   */
  fastify.post('/webhook/github', async (request, reply) => {
    try {
      const event = request.headers['x-github-event'];
      const payload = githubWebhookSchema.parse(request.body);
      
      logger.info(`Received GitHub webhook: ${event}`, { action: payload.action });

      // Handle different event types
      switch (event) {
        case 'pull_request':
          if (payload.action === 'closed' && payload.pull_request?.merged) {
            logger.info(`PR #${payload.pull_request.number} was merged`);
            // Could notify Telegram about merge
          }
          break;

        case 'workflow_run':
          if (payload.action === 'completed' && payload.workflow_run) {
            logger.info(
              `Workflow "${payload.workflow_run.name}" completed: ${payload.workflow_run.conclusion}`
            );
            // Could notify Telegram about workflow completion
          }
          break;
      }

      return reply.send({ ok: true });
    } catch (error) {
      logger.error('Failed to process GitHub webhook:', error);
      return reply.status(400).send({
        ok: false,
        error: error instanceof Error ? error.message : 'Invalid payload',
      });
    }
  });
}

