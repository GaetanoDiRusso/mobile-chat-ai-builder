import { Octokit } from '@octokit/rest';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';

const octokit = new Octokit({
  auth: config.GITHUB_TOKEN,
});

const [owner, repo] = config.GITHUB_REPO?.split('/') || ['', ''];

export interface WorkflowRun {
  id: number;
  name: string;
  status: string;
  conclusion: string | null;
  url: string;
  createdAt: string;
}

export interface PullRequest {
  number: number;
  title: string;
  url: string;
  state: string;
  draft: boolean;
  createdAt: string;
  user: string;
}

/**
 * Get recent workflow runs
 */
export async function getRecentWorkflowRuns(limit = 10): Promise<WorkflowRun[]> {
  try {
    const response = await octokit.actions.listWorkflowRunsForRepo({
      owner,
      repo,
      per_page: limit,
    });

    return response.data.workflow_runs.map((run) => ({
      id: run.id,
      name: run.name || 'Unknown',
      status: run.status || 'unknown',
      conclusion: run.conclusion,
      url: run.html_url,
      createdAt: run.created_at,
    }));
  } catch (error) {
    logger.error('Failed to fetch workflow runs:', error);
    throw error;
  }
}

/**
 * Get open pull requests
 */
export async function getOpenPullRequests(): Promise<PullRequest[]> {
  try {
    const response = await octokit.pulls.list({
      owner,
      repo,
      state: 'open',
      sort: 'created',
      direction: 'desc',
      per_page: 10,
    });

    return response.data.map((pr) => ({
      number: pr.number,
      title: pr.title,
      url: pr.html_url,
      state: pr.state,
      draft: pr.draft || false,
      createdAt: pr.created_at,
      user: pr.user?.login || 'unknown',
    }));
  } catch (error) {
    logger.error('Failed to fetch pull requests:', error);
    throw error;
  }
}

/**
 * Get a specific pull request
 */
export async function getPullRequest(prNumber: number): Promise<PullRequest | null> {
  try {
    const response = await octokit.pulls.get({
      owner,
      repo,
      pull_number: prNumber,
    });

    const pr = response.data;
    return {
      number: pr.number,
      title: pr.title,
      url: pr.html_url,
      state: pr.state,
      draft: pr.draft || false,
      createdAt: pr.created_at,
      user: pr.user?.login || 'unknown',
    };
  } catch (error) {
    logger.error(`Failed to fetch PR #${prNumber}:`, error);
    return null;
  }
}

/**
 * Get workflow run by ID
 */
export async function getWorkflowRun(runId: number): Promise<WorkflowRun | null> {
  try {
    const response = await octokit.actions.getWorkflowRun({
      owner,
      repo,
      run_id: runId,
    });

    const run = response.data;
    return {
      id: run.id,
      name: run.name || 'Unknown',
      status: run.status || 'unknown',
      conclusion: run.conclusion,
      url: run.html_url,
      createdAt: run.created_at,
    };
  } catch (error) {
    logger.error(`Failed to fetch workflow run ${runId}:`, error);
    return null;
  }
}

