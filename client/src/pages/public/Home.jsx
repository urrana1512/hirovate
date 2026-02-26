import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCalendar, FiUsers, FiAward } from 'react-icons/fi';
import api from '../../services/api';
import StatCounter from '../../components/public/StatCounter';
import FeatureCard from '../../components/public/FeatureCard';
import EventCard from '../../components/public/EventCard';
import JobCard from '../../components/public/JobCard';
import TestimonialCarousel from '../../components/public/TestimonialCarousel';
import DashboardMockupPreview from '../../components/public/DashboardMockupPreview';
import LogoMarquee from '../../components/public/LogoMarquee';
import CTABanner from '../../components/public/CTABanner';

const Home = () => {
  const [liveEvents, setLiveEvents] = useState([]);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [eventsRes, jobsRes] = await Promise.allSettled([
          api.get('/student/jobfests/public-browse'),
          api.get('/student/jobs/public-active')
        ]);
        if (eventsRes.status === 'fulfilled') {
          setLiveEvents((eventsRes.value.data?.data || []).slice(0, 3));
        }
        if (jobsRes.status === 'fulfilled') {
          setJobs((jobsRes.value.data?.data || []).slice(0, 3));
        }
      } catch {
        setLiveEvents([]);
        setJobs([]);
      }
    };
    loadData();
  }, []);

  const features = [
    { tag: 'Real-Time', title: 'Live Interview Queues', description: 'Contactless digital queues update via Socket.IO in real time, giving candidates live wait-time visibility.', visual: 'list' },
    { tag: 'Intelligence', title: 'AI Resume Analyzer', description: 'Automated ATS readiness checks score candidate resumes and surface missing technical keywords.', visual: 'progress' },
    { tag: 'Analytics', title: 'Placement Yield Stats', description: 'Full operational visibility on interview throughput, shortlists, and hiring outcomes.', visual: 'chart' },
    { tag: 'Verification', title: 'QR Identity & Admit Cards', description: 'Generate printable QR admit cards and event passes to streamline venue check-ins.', visual: 'list' },
    { tag: 'Scale', title: 'Multi-Drive Orchestration', description: 'Coordinate physical, virtual, or hybrid campus placement drives from one unified desk.', visual: 'progress' },
    { tag: 'Alerts', title: 'Automated Turn Alerts', description: 'Voice call simulations, emails, and in-app notifications keep candidates and recruiters synchronized.', visual: 'chart' }
  ];

  return (
    <div style={{ overflowX: 'hidden' }}>
      {/* 1. Hero Section */}
      <section
        className="hero-grid-pattern pt-5 pb-5 position-relative border-bottom"
        style={{ paddingTop: '6.5rem' }}
      >
        <div className="container position-relative pt-5 mt-4 text-center" style={{ zIndex: 10 }}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span
              className="badge rounded-pill px-3 py-2 fw-semibold text-uppercase tracking-wider mb-3"
              style={{
                backgroundColor: 'var(--hv-accent-soft)',
                color: 'var(--hv-accent)',
                border: '1px solid color-mix(in srgb, var(--hv-accent) 30%, transparent)',
                fontSize: '0.72rem'
              }}
            >
              ● Unified Recruitment Events &amp; Hiring Platform
            </span>

            <h1 className="display-3 fw-bold mb-3 mt-2 lh-sm font-display">
              Where Campus Hiring <br />
              <span style={{ color: 'var(--hv-accent)' }}>Moves at Scale</span>
            </h1>

            <p className="leading-relaxed mb-4 mx-auto fs-5" style={{ maxWidth: '640px', color: 'var(--hv-text-secondary)' }}>
              Hirovate connects institutions, hiring companies, and graduates. Run multi-company JobFest drives with live interview queues or publish direct openings in one cohesive workspace.
            </p>

            <div className="d-flex justify-content-center gap-3 flex-wrap mb-5">
              <Link to="/events" className="btn btn-primary px-4 py-2.5">
                Explore Events <FiArrowRight size={15} />
              </Link>
              <Link to="/register" className="btn btn-outline-primary px-4 py-2.5">
                Get Started
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <DashboardMockupPreview />
          </motion.div>
        </div>
      </section>

      {/* 2. Stats Bar */}
      <section className="py-5 border-bottom" style={{ backgroundColor: 'var(--hv-sidebar)' }}>
        <div className="container">
          <div className="row g-4">
            <div className="col-6 col-md-3">
              <StatCounter endValue="150" label="Organizations Onboarded" suffix="+" />
            </div>
            <div className="col-6 col-md-3">
              <StatCounter endValue="450" label="Companies Hiring" suffix="+" />
            </div>
            <div className="col-6 col-md-3">
              <StatCounter endValue="25000" label="Students Placed" suffix="+" />
            </div>
            <div className="col-6 col-md-3">
              <StatCounter endValue="1200" label="JobFests Hosted" suffix="+" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Three Pillars */}
      <section className="py-5" style={{ backgroundColor: 'var(--hv-bg)' }}>
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Built for the Recruitment Ecosystem</h2>
            <p className="small mx-auto max-width-600" style={{ color: 'var(--hv-text-secondary)' }}>
              Three dedicated workspaces unified around real-time placement workflows.
            </p>
          </div>

          <div className="row g-4">
            {[
              {
                icon: <FiCalendar size={20} />,
                title: 'Host an Event',
                desc: 'For colleges, placement cells, and training institutes. Launch structured JobFests, vet companies, and monitor live queues.',
                link: '/for-organizations',
                cta: 'For Organizers →',
                tone: 'var(--hv-accent)',
                bg: 'var(--hv-accent-soft)'
              },
              {
                icon: <FiAward size={20} />,
                title: 'Hire Top Talent',
                desc: 'For recruiting teams. Join verified campus JobFests for bulk hiring or post direct roles to the candidate board.',
                link: '/for-companies',
                cta: 'For Recruiters →',
                tone: 'var(--hv-secondary)',
                bg: 'var(--hv-secondary-soft)'
              },
              {
                icon: <FiUsers size={20} />,
                title: 'Discover Opportunities',
                desc: 'For students and graduates. Analyze your resume, enroll in drives with QR passes, and track your live interview turn.',
                link: '/for-students',
                cta: 'For Students →',
                tone: 'var(--hv-info)',
                bg: 'var(--hv-info-soft)'
              }
            ].map((pillar) => (
              <div className="col-md-4" key={pillar.title}>
                <div className="hv-card p-4 h-100 d-flex flex-column text-start">
                  <div className="hv-icon-box mb-3" style={{ backgroundColor: pillar.bg, color: pillar.tone }}>
                    {pillar.icon}
                  </div>
                  <h5 className="fw-bold mb-2">{pillar.title}</h5>
                  <p className="small mb-4 leading-relaxed" style={{ color: 'var(--hv-text-secondary)' }}>
                    {pillar.desc}
                  </p>
                  <Link to={pillar.link} className="fw-semibold small mt-auto">
                    {pillar.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Feature Grid */}
      <section className="py-5 border-top border-bottom" style={{ backgroundColor: 'var(--hv-sidebar)' }}>
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Enterprise-Grade Placement Tools</h2>
            <p className="small mx-auto max-width-600" style={{ color: 'var(--hv-text-secondary)' }}>
              Purpose-built capabilities to eliminate bottlenecks and deliver measurable hiring speed.
            </p>
          </div>

          <div className="row g-4">
            {features.map((feat, idx) => (
              <div className="col-md-6 col-lg-4" key={idx}>
                <FeatureCard
                  tag={feat.tag}
                  title={feat.title}
                  description={feat.description}
                  visualType={feat.visual}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Upcoming JobFests Preview */}
      {liveEvents.length > 0 && (
        <section className="py-5" style={{ backgroundColor: 'var(--hv-bg)' }}>
          <div className="container py-4">
            <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2 text-start">
              <div>
                <h2 className="fw-bold mb-1">Upcoming Live JobFests</h2>
                <p className="small mb-0" style={{ color: 'var(--hv-text-secondary)' }}>
                  Join active multi-company placement drives hosted across institutions.
                </p>
              </div>
              <Link to="/events" className="fw-semibold small d-flex align-items-center gap-1">
                View All Events <FiArrowRight size={14} />
              </Link>
            </div>

            <div className="row g-4">
              {liveEvents.map((event) => (
                <div className="col-md-6 col-lg-4" key={event._id}>
                  <EventCard event={event} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Latest Jobs Preview */}
      {jobs.length > 0 && (
        <section className="py-5 border-top" style={{ backgroundColor: 'var(--hv-sidebar)' }}>
          <div className="container py-4">
            <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2 text-start">
              <div>
                <h2 className="fw-bold mb-1">Latest Open Opportunities</h2>
                <p className="small mb-0" style={{ color: 'var(--hv-text-secondary)' }}>
                  Apply directly to verified company roles across Hirovate.
                </p>
              </div>
              <Link to="/jobs" className="fw-semibold small d-flex align-items-center gap-1">
                View All Jobs <FiArrowRight size={14} />
              </Link>
            </div>

            <div className="row g-4">
              {jobs.map((job) => (
                <div className="col-md-6 col-lg-4" key={job._id}>
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Marquee */}
      <LogoMarquee />

      {/* 8. Testimonials */}
      <section className="py-5" style={{ backgroundColor: 'var(--hv-bg)' }}>
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Trusted by Placement Teams</h2>
            <p className="small mx-auto max-width-600" style={{ color: 'var(--hv-text-secondary)' }}>
              How organizers, recruiters, and graduates run faster placement drives on Hirovate.
            </p>
          </div>
          <div className="max-width-900 mx-auto">
            <TestimonialCarousel testimonials={MOCK_TESTIMONIALS} />
          </div>
        </div>
      </section>

      {/* 9. CTA */}
      <CTABanner />
    </div>
  );
};

const MOCK_TESTIMONIALS = [
  {
    quote:
      'Hirovate transformed our placement operations. We coordinated 45 employers and 1,200 students in one venue, completing over 600 screening interviews in 48 hours using the Live Queue board.',
    name: 'Dr. Aradhana Sen',
    role: 'Placement Dean',
    organization: 'IIT Bombay Placement Cell',
    statValue: '68%',
    statLabel: 'Faster Throughput',
    statDescription: 'Reduction in manual interview scheduling bottlenecks.'
  },
  {
    quote:
      'Participating in campus JobFests through Hirovate was seamless. We pre-screened candidates, verified attendance with QR passes, and managed rooms right from our recruiter console.',
    name: 'Rajesh Mathur',
    role: 'Hiring Lead',
    organization: 'Cognizant India',
    statValue: '2.4 Days',
    statLabel: 'Time-to-Hire',
    statDescription: 'Engineering shortlists finalized in under 3 days.'
  },
  {
    quote:
      'I monitored my live queue position from my phone, received my voice turn alert when I was next, and walked straight into the interview room without waiting in line for hours.',
    name: 'Anjali Mehta',
    role: 'B.Tech Graduate',
    organization: 'Placed Candidate',
    statValue: '100%',
    statLabel: 'Queue Clarity',
    statDescription: 'Zero blind waiting across multi-company drive rounds.'
  }
];

export default Home;
