import { useEffect, useState } from 'react';
import styles from './BuildInfoPage.module.css';

interface BuildInfo {
  version: string;
  buildTime: string;
  commitHash: string;
  branch: string;
  nodeVersion: string;
  environment: string;
}

// Build info is injected at build time via environment variables
const buildInfo: BuildInfo = {
  version: import.meta.env.VITE_APP_VERSION || '0.0.0',
  buildTime: import.meta.env.VITE_BUILD_TIME || new Date().toISOString(),
  commitHash: import.meta.env.VITE_COMMIT_HASH || 'development',
  branch: import.meta.env.VITE_BRANCH || 'local',
  nodeVersion: import.meta.env.VITE_NODE_VERSION || 'unknown',
  environment: import.meta.env.MODE || 'development',
};

export default function BuildInfoPage() {
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setUptime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Build Information</h1>
      <p className={styles.subtitle}>
        Current deployment details and runtime information
      </p>

      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.icon}>📦</span>
            <h3>Version</h3>
          </div>
          <div className={styles.cardValue}>{buildInfo.version}</div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.icon}>🌿</span>
            <h3>Branch</h3>
          </div>
          <div className={styles.cardValue}>{buildInfo.branch}</div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.icon}>🔗</span>
            <h3>Commit</h3>
          </div>
          <div className={styles.cardValue}>
            <code>{buildInfo.commitHash.slice(0, 8)}</code>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.icon}>⚙️</span>
            <h3>Environment</h3>
          </div>
          <div className={styles.cardValue}>
            <span className={`${styles.badge} ${styles[buildInfo.environment]}`}>
              {buildInfo.environment}
            </span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.icon}>🕐</span>
            <h3>Build Time</h3>
          </div>
          <div className={styles.cardValue}>
            {new Date(buildInfo.buildTime).toLocaleString()}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.icon}>⏱️</span>
            <h3>Session Uptime</h3>
          </div>
          <div className={styles.cardValue}>
            <code className={styles.uptime}>{formatUptime(uptime)}</code>
          </div>
        </div>
      </div>

      <div className={styles.raw}>
        <h3>Raw Build Data</h3>
        <pre>{JSON.stringify(buildInfo, null, 2)}</pre>
      </div>
    </div>
  );
}

