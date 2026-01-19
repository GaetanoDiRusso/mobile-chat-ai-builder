import type { Task } from '../task/parser.js';
import { MockLLMProvider } from './mock.js';

/**
 * LLM Provider Interface
 * 
 * Implement this interface to add support for different LLM providers.
 * 
 * Supported providers:
 * - mock: Returns pre-defined changes based on task keywords (for testing)
 * - claude: Anthropic Claude API (TODO)
 * - openai: OpenAI GPT-4 API (TODO)
 * 
 * To implement a real LLM provider:
 * 1. Create a new file (e.g., claude.ts)
 * 2. Implement the LLMProvider interface
 * 3. Add it to the switch statement in getLLMProvider()
 * 
 * Example prompt structure for real LLM:
 * ```
 * You are a coding agent. Given the following task, generate a plan
 * to implement it by modifying or creating files in a Vite React project.
 * 
 * Task: ${task.title}
 * Description: ${task.description}
 * Requirements: ${task.requirements.join('\n')}
 * 
 * Existing files: ${context.existingFiles.join('\n')}
 * 
 * Respond with a JSON object containing an array of changes...
 * ```
 */

export interface LLMProvider {
  /**
   * Provider name
   */
  name: string;

  /**
   * Generate an implementation plan based on a task
   */
  complete(request: CompletionRequest): Promise<CompletionResponse>;
}

export interface CompletionRequest {
  task: Task;
  context: {
    projectType: string;
    existingFiles: string[];
  };
}

export interface CompletionResponse {
  changes: FileChange[];
  summary: string;
}

export interface FileChange {
  path: string;
  action: 'create' | 'modify' | 'delete';
  content?: string;
  description: string;
}

/**
 * Get the configured LLM provider
 */
export function getLLMProvider(name: string): LLMProvider {
  switch (name) {
    case 'claude':
      // TODO: Implement Claude provider
      // return new ClaudeLLMProvider(process.env.ANTHROPIC_API_KEY);
      throw new Error(
        'Claude provider not yet implemented. Use "mock" for testing.\n' +
        'To implement, create services/agent/src/providers/claude.ts'
      );

    case 'openai':
      // TODO: Implement OpenAI provider
      // return new OpenAILLMProvider(process.env.OPENAI_API_KEY);
      throw new Error(
        'OpenAI provider not yet implemented. Use "mock" for testing.\n' +
        'To implement, create services/agent/src/providers/openai.ts'
      );

    case 'mock':
    default:
      return new MockLLMProvider();
  }
}


