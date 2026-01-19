import { Context, NarrowedContext } from 'telegraf';
import { Message, Update } from 'telegraf/types';
import { triggerAgentWorkflow } from '../../github/dispatch.js';
import { logger } from '../../utils/logger.js';
import { config } from '../../config.js';

type TextMessageContext = NarrowedContext<Context, Update.MessageUpdate<Message.TextMessage>>;

export async function handleNewCommand(ctx: TextMessageContext): Promise<void> {
  const text = ctx.message.text;
  const commandMatch = text.match(/^\/new\s+(.+)$/s);
  
  if (!commandMatch || !commandMatch[1]?.trim()) {
    await ctx.reply(
      '📝 Please provide a description of what you want to build:\n\n' +
      '`/new Add a button that shows the current time`\n\n' +
      'The more specific you are, the better the result!',
      { parse_mode: 'Markdown' }
    );
    return;
  }

  const taskDescription = commandMatch[1].trim();
  const userId = ctx.from.id;
  const username = ctx.from.username || ctx.from.first_name || 'unknown';

  logger.info(`New task from @${username} (${userId}): ${taskDescription}`);

  // Send acknowledgment
  const statusMessage = await ctx.reply(
    '🚀 Starting AI agent...\n\n' +
    `📋 Task: ${taskDescription.slice(0, 100)}${taskDescription.length > 100 ? '...' : ''}\n\n` +
    '⏳ Creating branch and generating code...'
  );

  try {
    // Trigger GitHub Actions workflow
    const result = await triggerAgentWorkflow({
      taskDescription,
      requestedBy: username,
      telegramChatId: ctx.chat.id.toString(),
      telegramMessageId: statusMessage.message_id.toString(),
    });

    if (result.success) {
      await ctx.telegram.editMessageText(
        ctx.chat.id,
        statusMessage.message_id,
        undefined,
        '✅ Agent workflow triggered!\n\n' +
        `📋 Task: ${taskDescription.slice(0, 100)}${taskDescription.length > 100 ? '...' : ''}\n\n` +
        `🔗 [View workflow run](https://github.com/${config.GITHUB_REPO}/actions)\n\n` +
        "I'll notify you when the PR is ready.",
        { parse_mode: 'Markdown' }
      );
    } else {
      throw new Error(result.error || 'Unknown error');
    }
  } catch (error) {
    logger.error('Failed to trigger agent workflow:', error);
    
    await ctx.telegram.editMessageText(
      ctx.chat.id,
      statusMessage.message_id,
      undefined,
      '❌ Failed to start the agent.\n\n' +
      `Error: ${error instanceof Error ? error.message : 'Unknown error'}\n\n` +
      'Please try again or check the logs.'
    );
  }
}

