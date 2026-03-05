import { FiSun, FiMoon } from 'react-icons/fi';
import { useTheme } from '../../context/useTheme';

const ThemeToggle = ({ className = '', showLabel = false }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`hv-theme-toggle ${className}`}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.45rem',
        height: '36px',
        padding: showLabel ? '0 0.85rem' : '0',
        width: showLabel ? 'auto' : '36px',
        borderRadius: 'var(--radius-sm)',
        backgroundColor: 'var(--hv-elevated)',
        border: '1px solid var(--hv-border)',
        color: 'var(--hv-text-primary)',
        cursor: 'pointer',
        transition: 'all var(--transition-fast)'
      }}
    >
      {isDark ? <FiSun size={16} style={{ color: 'var(--hv-warning)' }} /> : <FiMoon size={16} />}
      {showLabel && <span className="small fw-medium">{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
};

export default ThemeToggle;
