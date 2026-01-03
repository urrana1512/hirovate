import './SkeletonLoader.css';

const SkeletonLoader = ({ type = 'text', width = '100%', height = '18px', className = '' }) => {
  const baseStyle = { width, height };

  if (type === 'avatar') {
    return <div className={`skeleton skeleton-avatar ${className}`} style={{ width, height: width }} />;
  }

  if (type === 'card') {
    return (
      <div className={`skeleton-card hv-card p-4 ${className}`}>
        <div className="skeleton w-50 mb-3" style={{ height: '18px' }} />
        <div className="skeleton w-100 mb-2" style={{ height: '14px' }} />
        <div className="skeleton w-75 mb-2" style={{ height: '14px' }} />
        <div className="skeleton w-100 mb-4" style={{ height: '14px' }} />
        <div className="skeleton w-25 mt-auto" style={{ height: '32px' }} />
      </div>
    );
  }

  return <div className={`skeleton ${className}`} style={baseStyle} />;
};

export default SkeletonLoader;
