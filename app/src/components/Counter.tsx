import { useState } from 'react';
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
