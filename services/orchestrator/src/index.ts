import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { setupTelegramBot } from './telegram/bot.js';
import { healthRoutes } from './routes/health.js';
import { webhookRoutes } from './routes/webhook.js';
import { config, validateConfig } from './config.js';
import { logger } from './utils/logger.js';

async function main() {
  // Validate configuration
  const configErrors = validateConfig();
  if (configErrors.length > 0) {
    logger.error('Configuration errors:', configErrors);
    process.exit(1);
  }

  // Initialize Fastify
  const fastify = Fastify({
    logger: {
      level: config.LOG_LEVEL,
    },
  });

  // Register plugins
  await fastify.register(cors, {
    origin: true,
  });

  // Register routes
  await fastify.register(healthRoutes, { prefix: '/api' });
  await fastify.register(webhookRoutes, { prefix: '/api' });

  // Initialize Telegram bot
  const bot = setupTelegramBot();

  // Set up webhook or polling based on environment
  if (config.TELEGRAM_WEBHOOK_URL) {
    // Production: use webhooks
    const webhookPath = `/telegram-webhook/${config.TELEGRAM_BOT_TOKEN}`;
    
    fastify.post(webhookPath, async (request, reply) => {
      await bot.handleUpdate(request.body as any);
      return reply.send({ ok: true });
    });

    // Set webhook after server starts
    fastify.addHook('onReady', async () => {
      const webhookUrl = `${config.TELEGRAM_WEBHOOK_URL}${webhookPath}`;
      await bot.telegram.setWebhook(webhookUrl);
      logger.info(`Telegram webhook set to: ${webhookUrl}`);
    });
  } else {
    // Development: use polling
    bot.launch();
    logger.info('Telegram bot started in polling mode');

    // Graceful shutdown
    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));
  }

  // Start server
  try {
    const address = await fastify.listen({
      port: config.PORT,
      host: config.HOST,
    });
    logger.info(`Server listening at ${address}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

main().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});

