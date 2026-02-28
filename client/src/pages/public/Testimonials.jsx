import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CTABanner from '../../components/public/CTABanner';

const Testimonials = () => {
  const [activeFilter, setActiveFilter] = useState('All');

  const testimonials = [
    {
      category: 'Organizations',
      quote: "Hirovate changed our complete placement program strategy. We brought 45 employers and 1,200 students into Powai hall, and completed over 600 initial screening interviews inside 48 hours using the Live Queue board.",
      name: "Dr. Aradhana Sen",
      role: "Placement Dean",
      organization: "IIT Bombay Placement Cell",
      avatar: ""
    },
    {
      category: 'Companies',
      quote: "Hosting our hiring drive via Anna University JobFest was flawless. We pre-screened resumes using the builder integration, checked students in via QR cards, and monitored queue queues from our phone screen.",
      name: "Rajesh Mathur",
      role: "Hiring Lead",
      organization: "Cognizant India",
      avatar: ""
    },
    {
      category: 'Students',
      quote: "I checked live queue monitors on my phone, finished my B.Tech interview slot without waiting in line for hours, and got hired! The virtual admit card process is a massive lifesaver.",
      name: "Anjali Mehta",
      role: "B.Tech Graduate",
      organization: "Candidate",
      avatar: ""
    },
    {
      category: 'Organizations',
      quote: "Managing corporate recruitments used to mean months of emails and schedule overlaps. With Hirovate, we approve companies, review their roles, and track live checks instantly.",
      name: "Prof. S. R. Murthy",
      role: "Placement Officer",
      organization: "VIT University",
      avatar: ""
    },
    {
      category: 'Companies',
      quote: "The direct job posting board let us source candidates off-campus in less than a week. The resume scorer saved us hours of initial screening time.",
      name: "Sarah Jenkins",
      role: "Talent Acquisition",
      organization: "Syndell Solutions",
      avatar: ""
    },
    {
      category: 'Students',
      quote: "Having my interview passes, resume metrics, and company postings in one dashboard made off-campus jobs easy to track. Highly recommend Hirovate!",
      name: "Kabir Roy",
      role: "MCA Student",
      organization: "Candidate",
      avatar: ""
    }
  ];

  const filtered = activeFilter === 'All' ? testimonials : testimonials.filter(t => t.category === activeFilter);

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            Success Stories
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">Loved by Placement Ecosystems</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto">
            See how students, organizers, and recruiters share their placement success stories on Hirovate.
          </p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="py-5 bg-white">
        <div className="container">
          <div className="d-flex justify-content-center gap-2 mb-5">
            {['All', 'Organizations', 'Companies', 'Students'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`btn btn-sm px-4 py-2 rounded-pill fw-bold border-0 ${activeFilter === cat ? 'badge-public-accent' : 'bg-light text-dark'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Testimonials Grid */}
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeFilter}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="row g-4"
            >
              {filtered.map((t, idx) => (
                <div className="col-md-6 col-lg-4" key={idx}>
                  <div className="hv-card p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <span className="badge badge-public-sage mb-3 px-2.5 py-1.5 rounded-pill text-uppercase" style={{ fontSize: '0.65rem', fontWeight: 600 }}>
                        {t.category}
                      </span>
                      <p className="text-muted small leading-relaxed mb-4">“{t.quote}”</p>
                    </div>

                    <div className="d-flex align-items-center gap-3 pt-3 border-top mt-auto">
                      <div className="bg-light border rounded-circle d-flex align-items-center justify-content-center fw-bold text-public-accent" style={{ width: '40px', height: '40px', fontSize: '1rem', flexShrink: 0 }}>
                        {t.name.split(' ').map(n => n.charAt(0)).join('')}
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0 text-dark small">{t.name}</h6>
                        <span className="text-muted small" style={{ fontSize: '0.75rem' }}>{t.role} · {t.organization}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* CTA */}
      <CTABanner />
    </div>
  );
};

export default Testimonials;
