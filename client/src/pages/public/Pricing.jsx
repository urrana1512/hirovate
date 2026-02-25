import { useState } from 'react';
import { FiCheck, FiX } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import CTABanner from '../../components/public/CTABanner';

const Pricing = () => {
  const [billingTarget, setBillingTarget] = useState('organizations');

  const plans = {
    organizations: [
      { name: 'Starter Event Host', price: '₹9,999', period: '/event', desc: 'Best for single departments, college societies, or small job drives.', features: ['1 Live JobFest Drive', 'Up to 15 Participating Companies', 'Up to 300 Enrolled Candidates', 'Standard Live Interview Queue Boards', 'Verification Code Check-Ins', 'Email Support'] },
      { name: 'Growth Consortium', price: '₹24,999', period: '/event', desc: 'Best for engineering universities, management institutes, or regional cells.', features: ['1 Live JobFest Drive', 'Up to 50 Participating Companies', 'Unlimited Enrolled Candidates', 'Advanced AI Queue wait estimations', 'AI SMS & Email broadcasts', 'Priority Spreadsheets & PDF Yield Reports', 'Coordinators Live Desk Support'], popular: true },
      { name: 'Institutional Annual Pass', price: 'Custom Price', period: '/annual', desc: 'Best for institutional groups, universities with multi-annual drives.', features: ['Unlimited JobFests / Year', 'Unlimited Recruiter application screening', 'Dedicated Database Isolation', 'Branded custom subdomains', '24/7 Placement Success Manager Support', 'Custom Integration APIs'] }
    ],
    companies: [
      { name: 'Direct Post Starter', price: 'Free', period: '/always', desc: 'Post direct openings on the candidate board.', features: ['Up to 3 Standalone Job/Internship listings', 'Direct ATS applicant tracking dashboard', 'Standard resume card viewing', 'Standard applicant messaging'] },
      { name: 'Enterprise Sourcing', price: '₹4,999', period: '/month', desc: 'Best for active recruiting teams and HR departments.', features: ['Unlimited Standalone Job/Internship listings', 'Advanced ATS filtering and cutoff checks', 'Direct candidates pre-screening logs', 'AI Resume Scoring analyzer logs', 'Priority Applicant notifications support'], popular: true }
    ]
  };

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            Flexible Options
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">Simple, Transparent Pricing</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto">
            Choose the plan that suits your recruitment drive scales. Student candidates always register and apply 100% free.
          </p>
        </div>
      </section>

      {/* Target Toggle */}
      <section className="py-5 bg-white">
        <div className="container py-3">
          <div className="d-flex justify-content-center gap-3 mb-5">
            <button 
              onClick={() => setBillingTarget('organizations')}
              className={`btn btn-lg px-4 py-2 rounded-pill fw-bold border-0 ${billingTarget === 'organizations' ? 'badge-public-accent' : 'bg-light text-dark'}`}
              style={{ fontSize: '0.9rem' }}
            >
              For Event Organizers
            </button>
            <button 
              onClick={() => setBillingTarget('companies')}
              className={`btn btn-lg px-4 py-2 rounded-pill fw-bold border-0 ${billingTarget === 'companies' ? 'badge-public-accent' : 'bg-light text-dark'}`}
              style={{ fontSize: '0.9rem' }}
            >
              For Companies Hiring
            </button>
          </div>

          {/* Pricing Grid */}
          <div className="row g-4 justify-content-center">
            {plans[billingTarget].map((plan, idx) => (
              <div className="col-md-6 col-lg-4" key={idx}>
                <div 
                  className="card p-4 h-100 border-0 shadow-sm d-flex flex-column justify-content-between rounded-4 position-relative"
                  style={{
                    border: plan.popular ? '2px solid var(--hv-accent)' : '1px solid var(--hv-border)',
                    backgroundColor: plan.popular ? 'var(--hv-elevated)' : 'var(--hv-card)'
                  }}
                >
                  {plan.popular && (
                    <span 
                      className="badge badge-public-accent px-3 py-1 rounded-pill position-absolute"
                      style={{ top: '-12px', right: '20px', fontSize: '0.7rem', fontWeight: 600 }}
                    >
                      Most Popular
                    </span>
                  )}
                  <div>
                    <h5 className="fw-bold text-public-primary mb-1">{plan.name}</h5>
                    <p className="text-muted small leading-relaxed mb-4">{plan.desc}</p>
                    
                    <div className="mb-4">
                      <span className="display-5 fw-bold text-dark">{plan.price}</span>
                      <span className="text-muted small">{plan.period}</span>
                    </div>

                    <ul className="list-unstyled d-flex flex-column gap-2 border-top pt-4">
                      {plan.features.map((f, fIdx) => (
                        <li className="d-flex align-items-start gap-2 small text-muted" key={fIdx}>
                          <FiCheck className="text-success mt-1 flex-shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 mt-auto">
                    <Link to="/register" className={`btn w-100 fw-bold py-2 ${plan.popular ? 'btn-public-primary' : 'btn-public-outline'}`}>
                      Get Started
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTABanner />
    </div>
  );
};

export default Pricing;
