import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiPlay, FiPause } from 'react-icons/fi';

const TestimonialCarousel = ({ testimonials }) => {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPlaying, testimonials.length]);

  const handlePrev = () => setIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  const handleNext = () => setIndex((prev) => (prev + 1) % testimonials.length);

  const current = testimonials[index] || {};

  return (
    <div className="hv-card overflow-hidden">
      <div className="row g-0">
        <div className="col-md-7 p-4 p-md-5 d-flex flex-column justify-content-between text-start" style={{ minHeight: '300px' }}>
          <div>
            <span className="display-4 fw-bold d-block mb-2" style={{ color: 'var(--hv-accent)', lineHeight: 0.8 }}>
              &ldquo;
            </span>
            <AnimatePresence mode="wait">
              <motion.p
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
                className="leading-relaxed fs-6 mb-4"
                style={{ color: 'var(--hv-text-secondary)' }}
              >
                {current.quote}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="d-flex align-items-center justify-content-between border-top pt-3 flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <img
                src={
                  current.avatar ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(current.name || 'User')}&background=1A1F26&color=B8F36B`
                }
                alt={current.name}
                className="rounded-circle border"
                style={{ width: '44px', height: '44px', objectFit: 'cover' }}
              />
              <div>
                <h6 className="fw-bold mb-0 small">{current.name}</h6>
                <span className="small" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.75rem' }}>
                  {current.role} · {current.organization}
                </span>
              </div>
            </div>

            <div className="d-flex align-items-center gap-1.5">
              <button type="button" onClick={handlePrev} className="icon-btn" aria-label="Previous testimonial">
                <FiChevronLeft size={16} />
              </button>
              <button type="button" onClick={() => setIsPlaying((p) => !p)} className="icon-btn" aria-label={isPlaying ? 'Pause' : 'Play'}>
                {isPlaying ? <FiPause size={14} /> : <FiPlay size={14} />}
              </button>
              <button type="button" onClick={handleNext} className="icon-btn" aria-label="Next testimonial">
                <FiChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        <div
          className="col-md-5 p-4 p-md-5 d-flex flex-column justify-content-center text-center position-relative border-start"
          style={{ backgroundColor: 'var(--hv-elevated)', minHeight: '260px' }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="display-4 fw-bold font-mono mb-2" style={{ color: 'var(--hv-accent)' }}>
                {current.statValue}
              </h2>
              <h6 className="fw-bold text-uppercase tracking-wider mb-2 small" style={{ color: 'var(--hv-text-primary)' }}>
                {current.statLabel}
              </h6>
              <p className="small leading-relaxed mx-auto mb-0" style={{ maxWidth: '280px', color: 'var(--hv-text-secondary)' }}>
                {current.statDescription}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="position-absolute bottom-0 start-0 w-100" style={{ height: '3px', backgroundColor: 'var(--hv-border)' }}>
            <motion.div
              key={index + '-' + isPlaying}
              initial={{ width: '0%' }}
              animate={isPlaying ? { width: '100%' } : { width: '0%' }}
              transition={{ duration: 5, ease: 'linear' }}
              className="h-100"
              style={{ backgroundColor: 'var(--hv-accent)' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestimonialCarousel;
