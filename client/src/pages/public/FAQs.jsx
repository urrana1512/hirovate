import { Link } from 'react-router-dom';
import FAQAccordion from '../../components/public/FAQAccordion';
import CTABanner from '../../components/public/CTABanner';

const FAQs = () => {
  const faqCategories = {
    'General': [
      { question: "What is Hirovate?", answer: "Hirovate is a startup placement platform that coordinates multi-company recruitment drives (JobFests) and standalone job board opportunities for university cells, hiring corporate recruiters, and student applicants." },
      { question: "Is Hirovate free for students?", answer: "Yes, student registration, resume building, AI analyzer scoring, digital admit card downloads, and live queue tracking are 100% free forever on the platform." }
    ],
    'Organizations': [
      { question: "How does the Super Admin approval work?", answer: "To host JobFests, organizations must upload their verified credentials and representative documents. Our platform admin reviews and approves profiles to maintain platform security." },
      { question: "What live monitor tools are provided during the JobFest?", answer: "Organizers get access to a Live Event Monitor Board showing candidate check-in counters, active recruiter rooms, wait time delays, and selected candidates list in real-time." }
    ],
    'Companies': [
      { question: "Can we post jobs directly without joining any event?", answer: "Yes! Recruiters can choose between applying to participate in a college JobFest drive or posting direct standalone openings on the board anytime." },
      { question: "How does the slot queue scheduler work?", answer: "coordinators track candidates waiting for their turn. When a candidate is checked in, they enter a live digital queue pos, letting them track wait times without standing in physical lines." }
    ],
    'Students': [
      { question: "How do I get my entry I-Card pass?", answer: "Once you register for a Live JobFest on your dashboard, fill in your B.Tech/MCA/MBA cutoff details, and click register, your virtual entry pass containing a QR code is generated instantly." },
      { question: "What does the AI Resume Scorer do?", answer: "Our AI scanner reviews your uploaded resume against default industry standards and specific job postings to suggest keyword optimizations and format checks." }
    ]
  };

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            Help & Resources
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">Frequently Asked Questions</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto">
            Find answers to common questions about accounts, hosting parameters, recruiter requests, and student dashboards.
          </p>
        </div>
      </section>

      {/* Accordion container */}
      <section className="py-5 bg-white">
        <div className="container py-3 max-width-800">
          <div className="row justify-content-center">
            <div className="col-lg-10">
              <FAQAccordion categories={faqCategories} />
              
              <div className="text-center mt-5">
                <p className="text-muted small">Still have questions that aren't answered here?</p>
                <Link to="/contact" className="text-public-accent fw-bold hover-lift-public small">
                  Contact Support Team →
                </Link>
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

export default FAQs;
