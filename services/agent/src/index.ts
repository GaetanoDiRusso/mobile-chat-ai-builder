#!/usr/bin/env node

import 'dotenv/config';
import { Command } from 'commander';
import { runAgent } from './agent.js';
import { logger } from './utils/logger.js';

const program = new Command();

program
  .name('agent')
  .description('AI coding agent that implements features based on task specifications')
  .version('1.0.0');

program
  .command('run')
  .description('Run the agent to implement a task')
  .requiredOption('-t, --task <path>', 'Path to task specification file (task.md)')
  .option('-o, --output <path>', 'Output directory for changes', '.')
  .option('--dry-run', 'Preview changes without applying them', false)
  .option('--provider <name>', 'LLM provider to use (mock, claude, openai)', 'mock')
  .action(async (options) => {
    try {
      logger.info('Starting agent run...');
      logger.info('Options:', options);

      await runAgent({
        taskFile: options.task,
        outputDir: options.output,
        dryRun: options.dryRun,
        provider: options.provider,
      });

      logger.info('Agent run completed successfully');
      process.exit(0);
    } catch (error) {
      logger.error('Agent run failed:', error);
      process.exit(1);
    }
  });

program
  .command('validate')
  .description('Validate a task specification file')
  .requiredOption('-t, --task <path>', 'Path to task specification file')
  .action(async (options) => {
    try {
      const { validateTaskFile } = await import('./task/parser.js');
      const result = await validateTaskFile(options.task);

      if (result.valid) {
        logger.info('✅ Task file is valid');
        logger.info('Parsed task:', result.task);
      } else {
        logger.error('❌ Task file is invalid:', result.errors);
        process.exit(1);
      }
    } catch (error) {
      logger.error('Validation failed:', error);
      process.exit(1);
    }
  });

program.parse();

