import type { LLMProvider, CompletionRequest, CompletionResponse } from './index.js';
import { logger } from '../utils/logger.js';

/**
 * Mock LLM Provider
 * 
 * Returns pre-defined changes based on task keywords.
 * Use this for testing the agent flow without calling a real LLM.
 * 
 * The mock provider recognizes these keywords in the task description:
 * - "health": Add a health endpoint/page
 * - "counter": Add a counter component
 * - "button": Add a button component
 * - "dark mode": Add dark mode toggle
 * - default: Add a simple placeholder feature
 */
export class MockLLMProvider implements LLMProvider {
  name = 'mock';

  async complete(request: CompletionRequest): Promise<CompletionResponse> {
    const { task } = request;
    const description = task.description.toLowerCase();

    logger.info(`[MockLLM] Processing task: ${task.title}`);

    // Match keywords to pre-defined implementations
    if (description.includes('health') || description.includes('status')) {
      return this.healthEndpointChanges();
    }

    if (description.includes('counter')) {
      return this.counterComponentChanges();
    }

    if (description.includes('button') || description.includes('click')) {
      return this.buttonComponentChanges();
    }

    if (description.includes('dark') || description.includes('theme')) {
      return this.darkModeChanges();
    }

    // Default: add a placeholder feature
    return this.defaultFeatureChanges(task.title);
  }

  private healthEndpointChanges(): CompletionResponse {
    return {
      summary: 'Added health check functionality',
      changes: [
        {
          path: 'app/src/pages/ApiHealthPage.tsx',
          action: 'create',
          description: 'Create API health check page',
          content: `import { useEffect, useState } from 'react';
import styles from './ApiHealthPage.module.css';

interface ApiStatus {
  endpoint: string;
  status: 'ok' | 'error' | 'loading';
  responseTime?: number;
}

export default function ApiHealthPage() {
  const [status, setStatus] = useState<ApiStatus[]>([
    { endpoint: '/api/health', status: 'loading' },
  ]);

  useEffect(() => {
    // Simulate API check
    const timer = setTimeout(() => {
      setStatus([
        { endpoint: '/api/health', status: 'ok', responseTime: 42 },
      ]);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={styles.container}>
      <h1>API Health Status</h1>
      <div className={styles.grid}>
        {status.map((s) => (
          <div key={s.endpoint} className={\`\${styles.card} \${styles[s.status]}\`}>
            <h3>{s.endpoint}</h3>
            <span className={styles.status}>{s.status.toUpperCase()}</span>
            {s.responseTime && <span className={styles.time}>{s.responseTime}ms</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
`,
        },
        {
          path: 'app/src/pages/ApiHealthPage.module.css',
          action: 'create',
          description: 'Create styles for API health page',
          content: `.container {
  animation: fadeIn 0.5s ease;
}

.container h1 {
  margin-bottom: var(--space-xl);
}

.grid {
  display: grid;
  gap: var(--space-md);
}

.card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: var(--space-lg);
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.card h3 {
  flex: 1;
  font-family: var(--font-mono);
}

.status {
  padding: 0.25em 0.75em;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
}

.card.ok .status {
  background: rgba(0, 255, 136, 0.2);
  color: var(--accent-primary);
}

.card.error .status {
  background: rgba(255, 80, 80, 0.2);
  color: #ff5050;
}

.card.loading .status {
  background: rgba(0, 204, 255, 0.2);
  color: var(--accent-secondary);
}

.time {
  font-family: var(--font-mono);
  color: var(--text-muted);
}
`,
        },
      ],
    };
  }

  private counterComponentChanges(): CompletionResponse {
    return {
      summary: 'Added counter component with increment/decrement',
      changes: [
        {
          path: 'app/src/components/Counter.tsx',
          action: 'create',
          description: 'Create counter component',
          content: `import { useState } from 'react';
import styles from './Counter.module.css';

interface CounterProps {
  initialValue?: number;
  step?: number;
}

export default function Counter({ initialValue = 0, step = 1 }: CounterProps) {
  const [count, setCount] = useState(initialValue);

  return (
    <div className={styles.counter}>
      <button 
        className={styles.button}
        onClick={() => setCount(c => c - step)}
        aria-label="Decrement"
      >
        −
      </button>
      <span className={styles.value}>{count}</span>
      <button 
        className={styles.button}
        onClick={() => setCount(c => c + step)}
        aria-label="Increment"
      >
        +
      </button>
    </div>
  );
}
`,
        },
        {
          path: 'app/src/components/Counter.module.css',
          action: 'create',
          description: 'Create counter component styles',
          content: `.counter {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.button {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--bg-elevated);
  border: 2px solid var(--border-color);
  color: var(--text-primary);
  font-size: 1.5rem;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.button:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
  box-shadow: 0 0 20px var(--accent-glow);
}

.value {
  font-size: 2rem;
  font-weight: 700;
  font-family: var(--font-mono);
  min-width: 80px;
  text-align: center;
  color: var(--accent-primary);
}
`,
        },
      ],
    };
  }

  private buttonComponentChanges(): CompletionResponse {
    return {
      summary: 'Added reusable button component',
      changes: [
        {
          path: 'app/src/components/Button.tsx',
          action: 'create',
          description: 'Create button component',
          content: `import styles from './Button.module.css';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
}: ButtonProps) {
  return (
    <button
      className={\`\${styles.button} \${styles[variant]} \${styles[size]}\`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
`,
        },
        {
          path: 'app/src/components/Button.module.css',
          action: 'create',
          description: 'Create button component styles',
          content: `.button {
  border-radius: 8px;
  font-weight: 600;
  transition: all var(--transition-fast);
}

.sm { padding: 0.5em 1em; font-size: 0.875rem; }
.md { padding: 0.75em 1.5em; font-size: 1rem; }
.lg { padding: 1em 2em; font-size: 1.125rem; }

.primary {
  background: var(--accent-primary);
  color: var(--bg-primary);
}

.primary:hover:not(:disabled) {
  box-shadow: 0 0 30px var(--accent-glow);
  transform: translateY(-2px);
}

.secondary {
  background: transparent;
  border: 2px solid var(--accent-primary);
  color: var(--accent-primary);
}

.ghost {
  background: transparent;
  color: var(--text-secondary);
}

.ghost:hover:not(:disabled) {
  color: var(--accent-primary);
}

.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
`,
        },
      ],
    };
  }

  private darkModeChanges(): CompletionResponse {
    return {
      summary: 'Added dark mode toggle component',
      changes: [
        {
          path: 'app/src/components/ThemeToggle.tsx',
          action: 'create',
          description: 'Create theme toggle component',
          content: `import { useState, useEffect } from 'react';
import styles from './ThemeToggle.module.css';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  return (
    <button
      className={styles.toggle}
      onClick={() => setIsDark(!isDark)}
      aria-label="Toggle theme"
    >
      <span className={styles.icon}>{isDark ? '🌙' : '☀️'}</span>
      <span className={styles.label}>{isDark ? 'Dark' : 'Light'}</span>
    </button>
  );
}
`,
        },
        {
          path: 'app/src/components/ThemeToggle.module.css',
          action: 'create',
          description: 'Create theme toggle styles',
          content: `.toggle {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: 100px;
  color: var(--text-primary);
  transition: all var(--transition-fast);
}

.toggle:hover {
  border-color: var(--accent-primary);
}

.icon {
  font-size: 1rem;
}

.label {
  font-size: 0.875rem;
  font-weight: 500;
}
`,
        },
      ],
    };
  }

  private defaultFeatureChanges(title: string): CompletionResponse {
    const safeName = title.replace(/[^a-zA-Z0-9]/g, '');
    
    return {
      summary: `Added feature: ${title}`,
      changes: [
        {
          path: `app/src/components/${safeName}Feature.tsx`,
          action: 'create',
          description: `Create ${title} feature component`,
          content: `import styles from './${safeName}Feature.module.css';

export default function ${safeName}Feature() {
  return (
    <div className={styles.container}>
      <h2>${title}</h2>
      <p>This feature was generated by the AI agent.</p>
      <p>Customize this component to implement the desired functionality.</p>
    </div>
  );
}
`,
        },
        {
          path: `app/src/components/${safeName}Feature.module.css`,
          action: 'create',
          description: `Create ${title} feature styles`,
          content: `.container {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: var(--space-xl);
}

.container h2 {
  margin-bottom: var(--space-md);
  color: var(--accent-primary);
}

.container p {
  color: var(--text-secondary);
  margin-bottom: var(--space-sm);
}
`,
        },
      ],
    };
  }
}

