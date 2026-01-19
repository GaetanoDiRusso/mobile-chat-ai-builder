import { Context, NarrowedContext } from 'telegraf';
import { Message, Update } from 'telegraf/types';
import { getRecentWorkflowRuns, getOpenPullRequests } from '../../github/api.js';
import { logger } from '../../utils/logger.js';
import { config } from '../../config.js';

type TextMessageContext = NarrowedContext<Context, Update.MessageUpdate<Message.TextMessage>>;

export async function handleStatusCommand(ctx: TextMessageContext): Promise<void> {
  await ctx.reply('🔍 Checking status...');

  try {
    const [workflows, pullRequests] = await Promise.all([
      getRecentWorkflowRuns(),
      getOpenPullRequests(),
    ]);

    let message = '📊 **Current Status**\n\n';

    // Recent workflow runs
    message += '🔄 **Recent Workflow Runs:**\n';
    if (workflows.length === 0) {
      message += '  _No recent runs_\n';
    } else {
      for (const run of workflows.slice(0, 5)) {
        const statusEmoji = getStatusEmoji(run.status, run.conclusion ?? undefined);
        message += `  ${statusEmoji} ${run.name} - ${run.status}`;
        if (run.conclusion) {
          message += ` (${run.conclusion})`;
        }
        message += '\n';
      }
    }

    message += '\n📋 **Open Pull Requests:**\n';
    if (pullRequests.length === 0) {
      message += '  _No open PRs_\n';
    } else {
      for (const pr of pullRequests.slice(0, 5)) {
        message += `  • [#${pr.number}](${pr.url}) ${pr.title}\n`;
      }
    }

    message += `\n🔗 [View all on GitHub](https://github.com/${config.GITHUB_REPO})`;

    await ctx.reply(message, { parse_mode: 'Markdown' });
  } catch (error) {
    logger.error('Failed to get status:', error);
    await ctx.reply(
      '❌ Failed to fetch status.\n\n' +
      `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

function getStatusEmoji(status: string, conclusion?: string): string {
  if (status === 'completed') {
    switch (conclusion) {
      case 'success': return '✅';
      case 'failure': return '❌';
      case 'cancelled': return '⏹️';
      default: return '⚪';
    }
  }
  
  switch (status) {
    case 'queued': return '🕐';
    case 'in_progress': return '🔄';
    case 'waiting': return '⏳';
    default: return '❓';
  }
}

