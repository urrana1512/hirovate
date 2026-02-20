import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMapPin, FiPhone, FiMail, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Student',
    subject: '',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }
    toast.success("Thank you! Your message has been sent successfully.");
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'Student',
      subject: '',
      message: ''
    });
  };

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            Get In Touch
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">Let's Start a Conversation</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto">
            Have questions about hosting placement events, sourcing company candidates, or profile setups? Our success desk is online 24/7.
          </p>
        </div>
      </section>

      {/* Form / Contact Grid */}
      <section className="py-5 bg-white">
        <div className="container py-4">
          <div className="row g-5">
            {/* Info Cards (Left) */}
            <div className="col-lg-5">
              <div className="bg-public-dark p-4 p-md-5 h-100 rounded-4 text-white d-flex flex-column justify-content-between">
                <div>
                  <h4 className="fw-bold text-public-secondary mb-3">Contact Information</h4>
                  <p className="text-white-50 small leading-relaxed mb-5">
                    Fill out the inquiry form on the right side and our coordinators desk will return feedback in less than 24 hours.
                  </p>
                </div>

                <div className="d-flex flex-column gap-4 text-start">
                  <div className="d-flex align-items-center gap-3">
                    <FiPhone className="text-public-accent fs-5" />
                    <span>+91 (080) 456-7890</span>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <FiMail className="text-public-accent fs-5" />
                    <span>support@hirovate.com</span>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <FiMapPin className="text-public-accent fs-5" />
                    <span>123 Innovation Drive, Sector 4<br />Tech Park, Bangalore 560001</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form (Right) */}
            <div className="col-lg-7">
              <div className="hv-card p-4 p-md-5 h-100 rounded-4">
                <form onSubmit={handleSubmit}>
