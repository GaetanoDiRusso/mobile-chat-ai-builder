import { Outlet, Link, useLocation } from 'react-router-dom';
import styles from './Layout.module.css';

const navItems = [
  { path: '/', label: 'Home' },
  { path: '/build-info', label: 'Build Info' },
  { path: '/health', label: 'Health' },
];

export default function Layout() {
  const location = useLocation();

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⚡</span>
          <span className={styles.logoText}>Chat AI Builder</span>
        </div>
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`${styles.navLink} ${
                location.pathname === item.path ? styles.active : ''
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <p>Built with AI • Deployed automatically</p>
      </footer>
    </div>
  );
}

