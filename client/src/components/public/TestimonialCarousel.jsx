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
