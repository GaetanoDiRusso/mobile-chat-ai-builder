import { writeFile, unlink, mkdir, access } from 'fs/promises';
import { dirname, join } from 'path';
import type { FileChange } from '../providers/index.js';
import { logger } from '../utils/logger.js';

export interface ApplyResult {
  applied: number;
  created: string[];
  modified: string[];
  deleted: string[];
  errors: string[];
}

/**
 * Apply a list of file changes to the filesystem
 */
export async function applyChanges(
  changes: FileChange[],
  baseDir: string
): Promise<ApplyResult> {
  const result: ApplyResult = {
    applied: 0,
    created: [],
    modified: [],
    deleted: [],
    errors: [],
  };

  for (const change of changes) {
    const fullPath = join(baseDir, change.path);

    try {
      switch (change.action) {
        case 'create':
          await createFile(fullPath, change.content || '');
          result.created.push(change.path);
          result.applied++;
          logger.info(`Created: ${change.path}`);
          break;

        case 'modify':
          await modifyFile(fullPath, change.content || '');
          result.modified.push(change.path);
          result.applied++;
          logger.info(`Modified: ${change.path}`);
          break;

        case 'delete':
          await deleteFile(fullPath);
          result.deleted.push(change.path);
          result.applied++;
          logger.info(`Deleted: ${change.path}`);
          break;
      }
    } catch (error) {
      const errorMessage = `Failed to ${change.action} ${change.path}: ${
        error instanceof Error ? error.message : 'Unknown error'
      }`;
      result.errors.push(errorMessage);
      logger.error(errorMessage);
    }
  }

  return result;
}

async function createFile(path: string, content: string): Promise<void> {
  // Ensure directory exists
  await mkdir(dirname(path), { recursive: true });

  // Check if file already exists
  const exists = await fileExists(path);
  if (exists) {
    throw new Error(`File already exists: ${path}`);
  }

  // Write file
  await writeFile(path, content, 'utf-8');
}

async function modifyFile(path: string, content: string): Promise<void> {
  // Check if file exists
  const exists = await fileExists(path);
  if (!exists) {
    // Create the file if it doesn't exist (treat modify as create)
    await mkdir(dirname(path), { recursive: true });
  }

  // Write file
  await writeFile(path, content, 'utf-8');
}

async function deleteFile(path: string): Promise<void> {
  // Check if file exists
  const exists = await fileExists(path);
  if (!exists) {
    throw new Error(`File does not exist: ${path}`);
  }

  // Delete file
  await unlink(path);
}

async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * Preview changes without applying them
 */
export function previewChanges(changes: FileChange[]): string {
  const lines: string[] = ['Changes to be applied:', ''];

  for (const change of changes) {
    const icon = change.action === 'create' ? '➕' : change.action === 'modify' ? '✏️' : '🗑️';
    lines.push(`${icon} ${change.action.toUpperCase()}: ${change.path}`);
    if (change.description) {
      lines.push(`   ${change.description}`);
    }
  }

  return lines.join('\n');
}

