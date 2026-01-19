type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLevel = (process.env.LOG_LEVEL as LogLevel) || 'info';
const isGitHubActions = process.env.GITHUB_ACTIONS === 'true';

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
}

function formatMessage(level: LogLevel, message: string, data?: unknown): string {
  const timestamp = new Date().toISOString();
  
  // Use GitHub Actions log commands for grouping and annotations
  if (isGitHubActions) {
    let prefix = '';
    switch (level) {
      case 'error':
        prefix = '::error::';
        break;
      case 'warn':
        prefix = '::warning::';
        break;
      case 'debug':
        prefix = '::debug::';
        break;
      default:
        prefix = '';
    }
    
    if (data !== undefined) {
      return `${prefix}${message} ${JSON.stringify(data)}`;
    }
    return `${prefix}${message}`;
  }
  
  // Regular format for local development
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
  
  if (data !== undefined) {
    return `${prefix} ${message} ${JSON.stringify(data)}`;
  }
  
  return `${prefix} ${message}`;
}

export const logger = {
  debug: (message: string, data?: unknown) => {
    if (shouldLog('debug')) {
      console.debug(formatMessage('debug', message, data));
    }
  },
  
  info: (message: string, data?: unknown) => {
    if (shouldLog('info')) {
      console.info(formatMessage('info', message, data));
    }
  },
  
  warn: (message: string, data?: unknown) => {
    if (shouldLog('warn')) {
      console.warn(formatMessage('warn', message, data));
    }
  },
  
  error: (message: string, data?: unknown) => {
    if (shouldLog('error')) {
      console.error(formatMessage('error', message, data));
    }
  },

  /**
   * Create a log group (collapsed in GitHub Actions)
   */
  group: (name: string) => {
    if (isGitHubActions) {
      console.log(`::group::${name}`);
    } else {
      console.log(`\n=== ${name} ===`);
    }
  },

  /**
   * End a log group
   */
  groupEnd: () => {
    if (isGitHubActions) {
      console.log('::endgroup::');
    }
  },
};

