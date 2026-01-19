import { Telegraf, Context } from 'telegraf';
import { message } from 'telegraf/filters';
import { config, isAllowedUser } from '../config.js';
import { logger } from '../utils/logger.js';
import { handleNewCommand } from './commands/new.js';
import { handleStatusCommand } from './commands/status.js';
import { handleHelpCommand } from './commands/help.js';
import { handleVoiceMessage } from './handlers/voice.js';

export interface BotContext extends Context {
  // Extended context if needed
}

export function setupTelegramBot(): Telegraf<BotContext> {
  const bot = new Telegraf<BotContext>(config.TELEGRAM_BOT_TOKEN);

  // Middleware: Check if user is allowed
  bot.use(async (ctx, next) => {
    const userId = ctx.from?.id;
    
    if (!userId) {
      logger.warn('Received message without user ID');
      return;
    }

    if (!isAllowedUser(userId)) {
      logger.warn(`Unauthorized access attempt from user ${userId}`);
      await ctx.reply('⛔ You are not authorized to use this bot.');
      return;
    }

    logger.debug(`Authorized request from user ${userId}`);
    return next();
  });

  // Error handling
  bot.catch((err, ctx) => {
    logger.error(`Error for ${ctx.updateType}:`, err);
    ctx.reply('❌ An error occurred. Please try again later.').catch(() => {});
  });

  // Commands
  bot.command('start', async (ctx) => {
    await ctx.reply(
      '👋 Welcome to the Chat AI Builder Bot!\n\n' +
      'I can help you build features through conversation.\n\n' +
      'Use /help to see available commands.'
    );
  });

  bot.command('new', handleNewCommand);
  bot.command('status', handleStatusCommand);
  bot.command('help', handleHelpCommand);

  // Voice message handler
  bot.on(message('voice'), (ctx) => handleVoiceMessage(ctx));

  // Text message handler (for follow-up messages)
  bot.on(message('text'), async (ctx) => {
    const text = ctx.message.text;
    
    // Ignore commands (already handled)
    if (text.startsWith('/')) {
      return;
    }

    await ctx.reply(
      '💡 To create a new feature, use the /new command:\n\n' +
      '`/new Add a dark mode toggle button`\n\n' +
      'Or use /help to see all available commands.',
      { parse_mode: 'Markdown' }
    );
  });

  return bot;
}

