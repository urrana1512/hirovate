import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown } from 'react-icons/fi';

const AccordionItem = ({ faq, isOpen, onToggle }) => {
  return (
    <div className="border-bottom py-3">
      <button 
        onClick={onToggle}
        className="w-100 btn btn-link p-0 text-start text-decoration-none d-flex justify-content-between align-items-center text-public-primary fw-bold fs-6 border-0"
        style={{ outline: 'none', boxShadow: 'none' }}
      >
        <span>{faq.question}</span>
        <motion.span 
          animate={{ rotate: isOpen ? 180 : 0 }}
          className="text-public-accent flex-shrink-0 ms-3"
        >
          <FiChevronDown size={20} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="text-muted small mt-2 mb-0 leading-relaxed pe-md-5" style={{ fontSize: '0.85rem' }}>
              {faq.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FAQAccordion = ({ categories }) => {
  const keys = Object.keys(categories);
  const [activeTab, setActiveTab] = useState(keys[0] || '');
  const [openIndex, setOpenIndex] = useState(null);

  const handleToggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const list = categories[activeTab] || [];

  return (
    <div>
      {/* Category Tabs */}
      <div className="d-flex justify-content-center gap-2 mb-4 flex-wrap">
        {keys.map((key) => (
          <button
            key={key}
            onClick={() => {
              setActiveTab(key);
              setOpenIndex(null);
            }}
            className={`btn btn-sm px-4 py-2 rounded-pill fw-semibold border-0 ${activeTab === key ? 'badge-public-accent' : 'bg-light text-dark'}`}
            style={{ fontSize: '0.85rem' }}
          >
            {key}
          </button>
        ))}
      </div>

      {/* Accordion list */}
      <div className="card border-0 shadow-sm p-4 rounded-4 bg-white" style={{ border: '1px solid rgba(211, 212, 192, 0.4)' }}>
        {list.length === 0 ? (
          <p className="text-muted text-center py-3 mb-0 small">No questions found under this category.</p>
        ) : (
          list.map((faq, idx) => (
            <AccordionItem
              key={idx}
              faq={faq}
              isOpen={openIndex === idx}
              onToggle={() => handleToggle(idx)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default FAQAccordion;
