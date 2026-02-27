import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUsers, FiBriefcase, FiCalendar, FiCheckCircle } from 'react-icons/fi';
import CTABanner from '../../components/public/CTABanner';

const HowItWorks = () => {
  const [activeTab, setActiveTab] = useState('organizations');

  const steps = {
    organizations: [
      { num: '01', title: 'Register Institution Profile', desc: 'Sign up as an organizer, fill out compliance details, upload verified organization certificates, and submit for quick Super Admin review.' },
      { num: '02', title: 'Schedule & Design JobFest', desc: 'Create your event details, set the date range, design eligibility criteria (allowed courses, graduation years), and open recruiter registrations.' },
      { num: '03', title: 'Onboard Companies & Students', desc: 'Recruiters apply to join with roles offered. Students enroll, submit academic info, and receive unique entry admit cards.' },
      { num: '04', title: 'Run Live Interview Queues', desc: 'Monitor queue participants, track interview slot timing feedback, resolve conflicts, and view real-time placement stats.' }
    ],
    companies: [
      { num: '01', title: 'Onboard Recruiter Profile', desc: 'Register your company profile. No immediate admin approval is required to get started browsing the platform.' },
      { num: '02', title: 'Select Your Hiring Path', desc: 'Choose between applying to join an existing college JobFest event, or posting standalone job listings directly on the platform.' },
      { num: '03', title: 'Manage Candidate Pipelines', desc: 'Review applicant resumes, pre-screen credentials, or invite students to live interview slots using the queue builder.' },
      { num: '04', title: 'Generate Final Offers', desc: 'Mark candidates as shortlisted, track attendance, and download final recruitment report yields instantly.' }
    ],
    students: [
      { num: '01', title: 'Set Up Placement Resume', desc: 'Create your student account, complete verification, and build your digital resume profile with skills and grades.' },
      { num: '02', title: 'Browse Events & Vacancies', desc: 'Explore upcoming physical/hybrid college JobFest drives or search through direct job listings posted by companies.' },
      { num: '03', title: 'Enroll & Generate I-Card', desc: 'Fill out drive credentials, click register, and immediately receive your virtual entry badge/pass QR code.' },
      { num: '04', title: 'Attend & Get Hired', desc: 'Scan your card at desk check-ins, join the real-time live queue, track your slot timer, and finish interviews.' }
    ]
  };

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            User Guide & Workflows
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">How Hirovate Works</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto">
            Discover how our three-sided platform coordinates event hosting, recruiter selections, and candidate placements seamlessly.
          </p>
        </div>
      </section>

      {/* Tab Selector */}
      <section className="py-5 bg-white">
        <div className="container py-4">
          <div className="d-flex justify-content-center gap-3 mb-5 flex-wrap">
            <button 
              onClick={() => setActiveTab('organizations')}
              className={`btn btn-lg px-4 py-3 rounded-pill fw-bold border-0 d-flex align-items-center gap-2 ${activeTab === 'organizations' ? 'badge-public-accent' : 'bg-light text-dark'}`}
            >
              <FiCalendar /> For Organizations
            </button>
            <button 
              onClick={() => setActiveTab('companies')}
              className={`btn btn-lg px-4 py-3 rounded-pill fw-bold border-0 d-flex align-items-center gap-2 ${activeTab === 'companies' ? 'badge-public-accent' : 'bg-light text-dark'}`}
            >
              <FiBriefcase /> For Companies
            </button>
            <button 
              onClick={() => setActiveTab('students')}
              className={`btn btn-lg px-4 py-3 rounded-pill fw-bold border-0 d-flex align-items-center gap-2 ${activeTab === 'students' ? 'badge-public-accent' : 'bg-light text-dark'}`}
            >
              <FiUsers /> For Students
            </button>
          </div>

          {/* Steps Timeline Grid */}
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="row g-4 justify-content-center"
            >
              {steps[activeTab].map((step, idx) => (
                <div className="col-md-6 col-lg-3" key={idx}>
                  <div className="card border-0 shadow-sm p-4 h-100 bg-public-beige hover-lift-public">
                    <div className="text-public-accent display-5 fw-bold mb-3">{step.num}</div>
                    <h5 className="fw-bold text-public-primary mb-2">{step.title}</h5>
                    <p className="text-muted small mb-0 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Real-time system section */}
      <section className="py-5 bg-public-beige border-top border-bottom">
        <div className="container py-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="badge badge-public-sage mb-3 px-3 py-1.5 rounded-pill fw-bold text-uppercase" style={{ fontSize: '0.7rem' }}>
                AI Queue Scheduling
              </span>
              <h2 className="fw-bold text-public-primary mb-3">Live Interview Queue Management</h2>
              <p className="text-muted leading-relaxed mb-4">
                Traditional job drives face long candidate lines and massive delays. Hirovate resolves this by moving the entire queue system online. Students scan their digital pass at check-in counters and join a live digital queue.
              </p>
              
              <div className="d-flex flex-column gap-3">
                <div className="d-flex align-items-start gap-3">
                  <FiCheckCircle className="text-success mt-1 flex-shrink-0" size={18} />
                  <div>
                    <h6 className="fw-bold mb-0 text-dark">Contactless Check-In</h6>
                    <p className="text-muted small mb-0">Students scan physical or mobile badges at desk counters.</p>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-3">
                  <FiCheckCircle className="text-success mt-1 flex-shrink-0" size={18} />
                  <div>
                    <h6 className="fw-bold mb-0 text-dark">Live Queue Estimator</h6>
                    <p className="text-muted small mb-0">AI estimates wait times and sends alert broadcasts when the slot is near.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6 text-center">
              {/* Mock System Preview */}
              <div className="premium-card p-4 bg-white shadow border text-start mx-auto" style={{ maxWidth: '480px' }}>
                <h6 className="fw-bold text-public-primary border-bottom pb-2 mb-3">Interview Queue Board</h6>
                
                <div className="d-flex flex-column gap-2.5">
                  <div className="p-2.5 bg-success bg-opacity-10 border border-success rounded d-flex justify-content-between text-success small fw-semibold">
                    <span>Interview Room 1</span>
                    <span>Ankit Roy (SWE) — Live</span>
                  </div>
                  <div className="p-2.5 bg-light border rounded d-flex justify-content-between text-dark small">
                    <span>Queue Pos 1</span>
                    <span>Priya Das (Data Eng) — Waiting</span>
                  </div>
                  <div className="p-2.5 bg-light border rounded d-flex justify-content-between text-dark small">
                    <span>Queue Pos 2</span>
                    <span>Sumit Sen (SWE) — Waiting</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTABanner />
    </div>
  );
};

export default HowItWorks;
