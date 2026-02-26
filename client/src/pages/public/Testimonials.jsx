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
