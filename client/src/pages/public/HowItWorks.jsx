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
