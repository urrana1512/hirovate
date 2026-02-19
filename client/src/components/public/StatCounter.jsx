import { useEffect, useState, useRef } from 'react';

const StatCounter = ({ endValue, label, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          let start = 0;
          const duration = 1200;
          const end = parseInt(endValue, 10);
          if (isNaN(end)) return;
          const increment = Math.ceil(end / (duration / 16));
          const timer = setInterval(() => {
            start += increment;
            if (start >= end) {
              setCount(end);
              clearInterval(timer);
            } else {
              setCount(start);
            }
          }, 16);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [endValue]);

  return (
    <div className="text-center p-3" ref={ref}>
      <h2 className="fw-bold font-mono display-5 mb-1" style={{ color: 'var(--hv-accent)' }}>
        {count.toLocaleString()}
        {suffix}
      </h2>
      <p
        className="small mb-0 fw-semibold text-uppercase tracking-wider"
        style={{ color: 'var(--hv-text-secondary)', fontSize: '0.73rem' }}
      >
        {label}
      </p>
    </div>
  );
};

export default StatCounter;
