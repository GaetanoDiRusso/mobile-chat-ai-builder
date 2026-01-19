import { useEffect, useState } from 'react';
import styles from './HealthPage.module.css';

interface HealthCheck {
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy' | 'checking';
  latency?: number;
  message?: string;
}

export default function HealthPage() {
  const [checks, setChecks] = useState<HealthCheck[]>([
    { name: 'Frontend', status: 'checking' },
    { name: 'Build Assets', status: 'checking' },
    { name: 'Browser APIs', status: 'checking' },
    { name: 'Local Storage', status: 'checking' },
  ]);

  useEffect(() => {
    // Simulate health checks
    const runChecks = async () => {
      const results: HealthCheck[] = [];

      // Frontend check
      const frontendStart = performance.now();
      results.push({
        name: 'Frontend',
        status: 'healthy',
        latency: Math.round(performance.now() - frontendStart),
        message: 'React app loaded successfully',
      });

      // Build assets check
      const assetCheck = document.querySelector('link[rel="stylesheet"]');
      results.push({
        name: 'Build Assets',
        status: assetCheck ? 'healthy' : 'degraded',
        message: assetCheck ? 'CSS loaded' : 'CSS may be missing',
      });

      // Browser APIs check
      const hasAPIs = 'fetch' in window && 'localStorage' in window;
      results.push({
        name: 'Browser APIs',
        status: hasAPIs ? 'healthy' : 'unhealthy',
        message: hasAPIs ? 'All required APIs available' : 'Some APIs missing',
      });

      // Local storage check
      try {
        localStorage.setItem('health-check', 'test');
        localStorage.removeItem('health-check');
        results.push({
          name: 'Local Storage',
          status: 'healthy',
          message: 'Read/write access confirmed',
        });
      } catch {
        results.push({
          name: 'Local Storage',
          status: 'unhealthy',
          message: 'Storage access denied',
        });
      }

      // Stagger the updates for visual effect
      for (let i = 0; i < results.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        setChecks((prev) => {
          const updated = [...prev];
          updated[i] = results[i];
          return updated;
        });
      }
    };

    runChecks();
  }, []);

  const overallStatus = checks.every((c) => c.status === 'healthy')
    ? 'healthy'
    : checks.some((c) => c.status === 'unhealthy')
      ? 'unhealthy'
      : checks.some((c) => c.status === 'checking')
        ? 'checking'
        : 'degraded';

  const statusEmoji = {
    healthy: '✅',
    degraded: '⚠️',
    unhealthy: '❌',
    checking: '🔄',
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>System Health</h1>
        <div className={`${styles.statusBadge} ${styles[overallStatus]}`}>
          <span className={styles.statusIcon}>{statusEmoji[overallStatus]}</span>
          <span>{overallStatus.toUpperCase()}</span>
        </div>
      </div>

      <div className={styles.checks}>
        {checks.map((check) => (
          <div
            key={check.name}
            className={`${styles.check} ${styles[check.status]}`}
          >
            <div className={styles.checkHeader}>
              <span className={styles.checkIcon}>{statusEmoji[check.status]}</span>
              <h3>{check.name}</h3>
              {check.latency !== undefined && (
                <span className={styles.latency}>{check.latency}ms</span>
              )}
            </div>
            {check.message && (
              <p className={styles.checkMessage}>{check.message}</p>
            )}
          </div>
        ))}
      </div>

      <div className={styles.info}>
        <h3>About Health Checks</h3>
        <p>
          This page verifies that the application is functioning correctly.
          These checks run client-side and verify browser capabilities and asset loading.
        </p>
        <p>
          In a production environment, you would also want to check:
        </p>
        <ul>
          <li>API endpoint connectivity</li>
          <li>Database connections</li>
          <li>External service integrations</li>
          <li>Cache availability</li>
        </ul>
      </div>
    </div>
  );
}

