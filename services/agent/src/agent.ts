import { readFile, writeFile, mkdir } from 'fs/promises';
import { dirname } from 'path';
import { parseTaskFile } from './task/parser.js';
import { getLLMProvider } from './providers/index.js';
import { applyChanges } from './changes/apply.js';
import { logger } from './utils/logger.js';

export interface AgentOptions {
  taskFile: string;
  outputDir: string;
  dryRun: boolean;
  provider: string;
}

export interface AgentResult {
  success: boolean;
  filesModified: string[];
  filesCreated: string[];
  error?: string;
}

export async function runAgent(options: AgentOptions): Promise<AgentResult> {
  const { taskFile, outputDir, dryRun, provider } = options;

  logger.info(`Reading task file: ${taskFile}`);

  // 1. Parse task specification
  const taskContent = await readFile(taskFile, 'utf-8');
  const task = await parseTaskFile(taskContent);

  logger.info(`Parsed task: ${task.title}`);
  logger.info(`Description: ${task.description}`);

  // 2. Get LLM provider
  const llm = getLLMProvider(provider);
  logger.info(`Using LLM provider: ${llm.name}`);

  // 3. Generate implementation plan
  const plan = await llm.complete({
    task: task,
    context: {
      projectType: 'vite-react',
      existingFiles: await getProjectFiles(outputDir),
    },
  });

  logger.info(`Generated plan with ${plan.changes.length} changes`);

  if (dryRun) {
    logger.info('Dry run mode - changes will not be applied');
    for (const change of plan.changes) {
      logger.info(`Would ${change.action}: ${change.path}`);
    }
    return {
      success: true,
      filesModified: plan.changes.filter((c) => c.action === 'modify').map((c) => c.path),
      filesCreated: plan.changes.filter((c) => c.action === 'create').map((c) => c.path),
    };
  }

  // 4. Apply changes
  const result = await applyChanges(plan.changes, outputDir);

  logger.info(`Applied ${result.applied} changes`);
  if (result.errors.length > 0) {
    logger.warn(`Encountered ${result.errors.length} errors:`, result.errors);
  }

  return {
    success: result.errors.length === 0,
    filesModified: result.modified,
    filesCreated: result.created,
    error: result.errors.length > 0 ? result.errors.join('\n') : undefined,
  };
}

async function getProjectFiles(dir: string): Promise<string[]> {
  const { glob } = await import('glob');
  
  try {
    const files = await glob('**/*.{ts,tsx,js,jsx,css,json}', {
      cwd: dir,
      ignore: ['node_modules/**', 'dist/**', '.git/**'],
    });
    return files;
  } catch {
    return [];
  }
}

/**
 * Save implementation result to a file for GitHub Actions to read
 */
export async function saveResult(result: AgentResult, outputPath: string): Promise<void> {
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(result, null, 2));
  logger.info(`Result saved to: ${outputPath}`);
}

