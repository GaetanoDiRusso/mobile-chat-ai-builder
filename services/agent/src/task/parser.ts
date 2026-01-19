import { readFile } from 'fs/promises';
import { z } from 'zod';

/**
 * Task specification schema
 * 
 * A task.md file should have the following format:
 * 
 * ```markdown
 * # Task Title
 * 
 * ## Description
 * What needs to be done...
 * 
 * ## Requirements
 * - Requirement 1
 * - Requirement 2
 * 
 * ## Target Files (optional)
 * - app/src/pages/HomePage.tsx
 * - app/src/components/NewComponent.tsx
 * 
 * ## Examples (optional)
 * Code examples or references...
 * ```
 */

export interface Task {
  title: string;
  description: string;
  requirements: string[];
  targetFiles: string[];
  examples: string;
  rawContent: string;
}

export interface ValidationResult {
  valid: boolean;
  task?: Task;
  errors?: string[];
}

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  requirements: z.array(z.string()),
  targetFiles: z.array(z.string()),
  examples: z.string(),
  rawContent: z.string(),
});

/**
 * Parse a task specification from markdown content
 */
export async function parseTaskFile(content: string): Promise<Task> {
  const sections = parseSections(content);

  const task: Task = {
    title: sections.title || 'Untitled Task',
    description: sections.description || '',
    requirements: parseList(sections.requirements || ''),
    targetFiles: parseList(sections['target files'] || sections.files || ''),
    examples: sections.examples || '',
    rawContent: content,
  };

  // Validate
  const result = taskSchema.safeParse(task);
  if (!result.success) {
    throw new Error(`Invalid task specification: ${result.error.message}`);
  }

  return task;
}

/**
 * Validate a task file and return detailed results
 */
export async function validateTaskFile(path: string): Promise<ValidationResult> {
  try {
    const content = await readFile(path, 'utf-8');
    const task = await parseTaskFile(content);
    return { valid: true, task };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { valid: false, errors: [errorMessage] };
  }
}

/**
 * Parse markdown into sections based on headers
 */
function parseSections(content: string): Record<string, string> {
  const sections: Record<string, string> = {};
  const lines = content.split('\n');
  
  let currentSection = 'title';
  let currentContent: string[] = [];
  let titleFound = false;

  for (const line of lines) {
    // Check for headers
    const h1Match = line.match(/^#\s+(.+)$/);
    const h2Match = line.match(/^##\s+(.+)$/);

    if (h1Match && !titleFound) {
      // First H1 is the title
      sections.title = h1Match[1].trim();
      titleFound = true;
      continue;
    }

    if (h2Match) {
      // Save previous section
      if (currentContent.length > 0) {
        sections[currentSection] = currentContent.join('\n').trim();
      }
      
      // Start new section
      currentSection = h2Match[1].toLowerCase().trim();
      currentContent = [];
      continue;
    }

    currentContent.push(line);
  }

  // Save last section
  if (currentContent.length > 0) {
    sections[currentSection] = currentContent.join('\n').trim();
  }

  return sections;
}

/**
 * Parse a markdown list into an array of strings
 */
function parseList(content: string): string[] {
  const items: string[] = [];
  const lines = content.split('\n');

  for (const line of lines) {
    const match = line.match(/^[-*]\s+(.+)$/);
    if (match) {
      items.push(match[1].trim());
    }
  }

  return items;
}

