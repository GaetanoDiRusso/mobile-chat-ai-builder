import styles from './HomePage.module.css';
import Counter from '../components/Counter';

export default function HomePage() {
  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <h1 className={styles.title}>
          Build Apps with
          <span className={styles.highlight}> AI Chat</span>
        </h1>
        <p className={styles.subtitle}>
          Tell the bot what you want. Watch it build, test, and deploy.
          No setup required.
        </p>
        <div className={styles.features}>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>💬</span>
            <h3>Chat to Build</h3>
            <p>Send a message describing your feature</p>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>🤖</span>
            <h3>AI Agent</h3>
            <p>Agent writes code, runs tests, creates PR</p>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>🚀</span>
            <h3>Auto Deploy</h3>
            <p>Preview URL generated, ready to review</p>
          </div>
        </div>
      </section>

      <section className={styles.demo}>
        <h2>🎉 AI-Generated Component Demo</h2>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          padding: 'var(--space-xl)',
          background: 'var(--bg-card)',
          borderRadius: '12px',
          marginBottom: 'var(--space-2xl)',
          border: '1px solid var(--border-color)'
        }}>
          <Counter initialValue={0} step={1} />
        </div>
      </section>

      <section className={styles.demo}>
        <h2>How It Works</h2>
        <div className={styles.timeline}>
          <div className={styles.step}>
            <div className={styles.stepNumber}>1</div>
            <div className={styles.stepContent}>
              <h4>Send Command</h4>
              <code>/new Add a dark mode toggle</code>
            </div>
          </div>
          <div className={styles.step}>
            <div className={styles.stepNumber}>2</div>
            <div className={styles.stepContent}>
              <h4>Agent Works</h4>
              <p>Creates branch, implements feature, runs tests</p>
            </div>
          </div>
          <div className={styles.step}>
            <div className={styles.stepNumber}>3</div>
            <div className={styles.stepContent}>
              <h4>Review PR</h4>
              <p>Get link to PR + preview deployment</p>
            </div>
          </div>
          <div className={styles.step}>
            <div className={styles.stepNumber}>4</div>
            <div className={styles.stepContent}>
              <h4>Merge & Ship</h4>
              <p>Merge to staging, auto-deploys live</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

