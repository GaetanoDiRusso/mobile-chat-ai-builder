import { Octokit } from '@octokit/rest';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';

const octokit = new Octokit({
  auth: config.GITHUB_TOKEN,
});

const [owner, repo] = config.GITHUB_REPO?.split('/') || ['', ''];

export interface AgentWorkflowInput {
  taskDescription: string;
  requestedBy: string;
  telegramChatId: string;
  telegramMessageId: string;
}

export interface DispatchResult {
  success: boolean;
  error?: string;
}

/**
 * Trigger the agent workflow via repository_dispatch
 * 
 * This sends an event to GitHub that triggers the agent-run.yml workflow.
 */
export async function triggerAgentWorkflow(input: AgentWorkflowInput): Promise<DispatchResult> {
  try {
    logger.info('Triggering agent workflow:', input);

    // Create a unique branch name
    const branchName = `ai/${Date.now()}-${sanitizeBranchName(input.taskDescription.slice(0, 30))}`;

    await octokit.repos.createDispatchEvent({
      owner,
      repo,
      event_type: 'agent-task',
      client_payload: {
        task_description: input.taskDescription,
        requested_by: input.requestedBy,
        branch_name: branchName,
        target_branch: config.GITHUB_STAGING_BRANCH,
        telegram_chat_id: input.telegramChatId,
        telegram_message_id: input.telegramMessageId,
      },
    });

    logger.info(`Successfully triggered agent workflow for branch: ${branchName}`);
    
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error('Failed to trigger agent workflow:', error);
    
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * Trigger the agent workflow via workflow_dispatch
 * 
 * Alternative method that uses workflow_dispatch instead of repository_dispatch.
 * This allows the workflow to be triggered manually from the GitHub UI as well.
 */
export async function triggerAgentWorkflowDirect(input: AgentWorkflowInput): Promise<DispatchResult> {
  try {
    logger.info('Triggering agent workflow (direct):', input);

    const branchName = `ai/${Date.now()}-${sanitizeBranchName(input.taskDescription.slice(0, 30))}`;

    await octokit.actions.createWorkflowDispatch({
      owner,
      repo,
      workflow_id: 'agent-run.yml',
      ref: config.GITHUB_DEFAULT_BRANCH,
      inputs: {
        task_description: input.taskDescription,
        requested_by: input.requestedBy,
        branch_name: branchName,
        target_branch: config.GITHUB_STAGING_BRANCH,
        telegram_chat_id: input.telegramChatId,
        telegram_message_id: input.telegramMessageId,
      },
    });

    logger.info(`Successfully triggered agent workflow (direct) for branch: ${branchName}`);
    
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error('Failed to trigger agent workflow (direct):', error);
    
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * Sanitize a string for use in a branch name
 */
function sanitizeBranchName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
}

