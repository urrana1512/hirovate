import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { FiUpload, FiArrowRight, FiArrowLeft, FiCheck, FiFileText } from 'react-icons/fi';

const CompleteProfileWizard = ({ profile, onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    orgName: profile?.orgName || '',
    orgType: profile?.orgType || 'College / University',
    yearEstablished: profile?.yearEstablished || '',
    website: profile?.website || '',
    logoUrl: profile?.logoUrl || '',
    address: {
      street: profile?.address?.street || '',
      city: profile?.address?.city || '',
      state: profile?.address?.state || '',
      pincode: profile?.address?.pincode || '',
    },
    registrationNumber: profile?.registrationNumber || '',
    verificationDocUrl: profile?.verificationDocUrl || '',
    description: profile?.description || '',
    representative: {
      fullName: profile?.representative?.fullName || '',
      designation: profile?.representative?.designation || '',
      email: profile?.representative?.email || '',
      phone: profile?.representative?.phone || '',
      idProofUrl: profile?.representative?.idProofUrl || '',
    },
    intent: {
      why: profile?.intent?.why || '',
      organizedBefore: profile?.intent?.organizedBefore || false,
      pastExperience: profile?.intent?.pastExperience || '',
      expectedStudents: profile?.intent?.expectedStudents || '',
      expectedCompanies: profile?.intent?.expectedCompanies || '',
    }
  });

  const [loading, setLoading] = useState(false);

  const orgTypes = [
    'College / University',
    'Coaching Institute / Training Academy',
    'Skill Development Center',
    'Alumni Association',
    'Corporate HR Consultancy',
    'Government Employment Body',
    'Industry Association / Chamber of Commerce',
    'Other'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const handleFileUpload = (e, callback) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      toast.error('File size must be strictly under 1MB!');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      callback(reader.result);
      toast.success(`Uploaded ${file.name} successfully!`);
    };
    reader.readAsDataURL(file);
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.orgName || !formData.orgType || !formData.description) {
        return toast.error('Please fill in all required fields');
      }
    } else if (step === 2) {
      if (!formData.address.street || !formData.address.city || !formData.address.state || !formData.address.pincode) {
        return toast.error('Please fill in full address details');
      }
    } else if (step === 3) {
      if (!formData.representative.fullName || !formData.representative.designation || !formData.representative.email || !formData.representative.phone) {
        return toast.error('Please fill in representative details');
      }
    }
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Put to profile update endpoint
      const res = await api.put('/organizer/profile', {
        ...formData,
        status: 'pending' // Force status back to pending for admin re-verification
      });
      toast.success(res.data.message || 'Profile submitted for review!');
      if (onComplete) onComplete();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit profile');
    } finally {
      setLoading(false);
    }
  };

  const stepProgress = (step / 4) * 100;

  return (
    <div className="container py-5 mt-5">
      <div className="row justify-content-center">
        <div className="col-md-10 col-lg-8">
          <div className="premium-card p-4 p-md-5">
            {/* Header */}
            <div className="text-center mb-5">
              <h2 className="fw-bold text-main">Complete Your Profile</h2>
              <p className="text-muted">Fill out your organization details to unlock your JobFest hosting panel.</p>
              
              {profile?.status === 'more_info' && profile.moreInfoNote && (
                <div className="alert alert-warning text-start mt-3 border-0 shadow-sm">
                  <strong>Message from Super Admin:</strong>
                  <p className="mb-0 mt-1 small text-dark">{profile.moreInfoNote}</p>
                </div>
              )}
            </div>

            {/* Stepper Progress Bar */}
            <div className="mb-4">
              <div className="d-flex justify-content-between mb-2">
                <span className="small fw-bold text-primary">Step {step} of 4</span>
                <span className="small text-muted">{Math.round(stepProgress)}% Completed</span>
              </div>
              <div className="progress" style={{ height: '6px' }}>
                <div 
                  className="progress-bar bg-primary" 
                  role="progressbar" 
                  style={{ width: `${stepProgress}%`, transition: 'width 0.4s ease' }} 
                  aria-valuenow={stepProgress} 
                  aria-valuemin="0" 
                  aria-valuemax="100"
                />
              </div>
            </div>

            {/* Steps Form */}
            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <h5 className="fw-bold mb-4">1. Organization Details</h5>
                    
                    <div className="mb-3">
                      <label className="form-label small fw-semibold text-muted">Official Registered Name *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.orgName} 
                        onChange={(e) => handleInputChange('orgName', e.target.value)} 
                        placeholder="e.g. Stanford University"
                        required 
                      />
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label small fw-semibold text-muted">Organization Type *</label>
                        <select 
                          className="form-select" 
                          value={formData.orgType} 
                          onChange={(e) => handleInputChange('orgType', e.target.value)}
                        >
                          {orgTypes.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>

                      <div className="col-md-6 mb-3">
                        <label className="form-label small fw-semibold text-muted">Year Established</label>
                        <input 
                          type="number" 
                          className="form-control" 
                          value={formData.yearEstablished} 
                          onChange={(e) => handleInputChange('yearEstablished', e.target.value)} 
                          placeholder="e.g. 1995"
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold text-muted">Official Website Link</label>
                      <input 
                        type="url" 
                        className="form-control" 
                        value={formData.website} 
                        onChange={(e) => handleInputChange('website', e.target.value)} 
                        placeholder="https://example.edu"
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold text-muted">Organization Description / About *</label>
                      <textarea 
                        className="form-control" 
                        rows="4"
                        value={formData.description} 
                        onChange={(e) => handleInputChange('description', e.target.value)} 
                        placeholder="Tell us about your organization..."
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label small fw-semibold text-muted">Upload Organization Logo</label>
                      <div className="d-flex align-items-center gap-3">
                        {formData.logoUrl && (
                          <img 
                            src={formData.logoUrl} 
                            alt="Logo preview" 
                            style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} 
                          />
                        )}
                        <label className="btn btn-outline-secondary d-flex align-items-center gap-2">
                          <FiUpload /> Choose File (under 1MB)
                          <input 
                            type="file" 
                            accept="image/*" 
                            style={{ display: 'none' }} 
                            onChange={(e) => handleFileUpload(e, (res) => handleInputChange('logoUrl', res))}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="d-flex justify-content-end mt-4">
                      <button type="button" className="btn btn-primary d-flex align-items-center gap-2 py-2 px-4" onClick={handleNext}>
                        Next Step <FiArrowRight />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <h5 className="fw-bold mb-4">2. Address & Verification Document</h5>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold text-muted">Street Address *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.address.street} 
                        onChange={(e) => handleNestedChange('address', 'street', e.target.value)} 
                        placeholder="e.g. 100 University Ave"
                        required 
                      />
                    </div>

                    <div className="row">
                      <div className="col-md-4 mb-3">
                        <label className="form-label small fw-semibold text-muted">City *</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={formData.address.city} 
                          onChange={(e) => handleNestedChange('address', 'city', e.target.value)} 
                          placeholder="e.g. Stanford"
                          required 
                        />
                      </div>
                      <div className="col-md-4 mb-3">
                        <label className="form-label small fw-semibold text-muted">State *</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={formData.address.state} 
                          onChange={(e) => handleNestedChange('address', 'state', e.target.value)} 
                          placeholder="e.g. CA"
                          required 
                        />
                      </div>
                      <div className="col-md-4 mb-3">
                        <label className="form-label small fw-semibold text-muted">Pincode *</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={formData.address.pincode} 
                          onChange={(e) => handleNestedChange('address', 'pincode', e.target.value)} 
                          placeholder="e.g. 94305"
                          required 
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold text-muted">Registration / License Number</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.registrationNumber} 
                        onChange={(e) => handleInputChange('registrationNumber', e.target.value)} 
                        placeholder="e.g. REG-123456"
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label small fw-semibold text-muted">Upload Verification Document (PDF/Image) *</label>
                      <p className="text-muted small mb-2">Upload license, certificate, or affiliation letter for verification.</p>
                      <div className="d-flex align-items-center gap-3">
                        {formData.verificationDocUrl && (
                          <div className="d-flex align-items-center gap-2 text-success small">
                            <FiFileText size={20} /> Document Loaded
                          </div>
                        )}
                        <label className="btn btn-outline-secondary d-flex align-items-center gap-2">
                          <FiUpload /> Choose File (under 1MB)
                          <input 
                            type="file" 
                            accept="application/pdf,image/*" 
                            style={{ display: 'none' }} 
                            onChange={(e) => handleFileUpload(e, (res) => handleInputChange('verificationDocUrl', res))}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between mt-4">
                      <button type="button" className="btn btn-light d-flex align-items-center gap-2" onClick={handleBack}>
                        <FiArrowLeft /> Back
                      </button>
                      <button type="button" className="btn btn-primary d-flex align-items-center gap-2 py-2 px-4" onClick={handleNext}>
                        Next Step <FiArrowRight />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <h5 className="fw-bold mb-4">3. Authorized Representative Details</h5>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold text-muted">Full Name *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.representative.fullName} 
                        onChange={(e) => handleNestedChange('representative', 'fullName', e.target.value)} 
                        placeholder="e.g. Dr. Jane Smith"
                        required 
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold text-muted">Designation *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.representative.designation} 
                        onChange={(e) => handleNestedChange('representative', 'designation', e.target.value)} 
                        placeholder="e.g. Dean of Placements"
                        required 
                      />
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label small fw-semibold text-muted">Official Email *</label>
                        <input 
                          type="email" 
                          className="form-control" 
                          value={formData.representative.email} 
                          onChange={(e) => handleNestedChange('representative', 'email', e.target.value)} 
                          placeholder="janesmith@university.edu"
                          required 
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label small fw-semibold text-muted">Phone Number *</label>
                        <input 
                          type="tel" 
                          className="form-control" 
                          value={formData.representative.phone} 
                          onChange={(e) => handleNestedChange('representative', 'phone', e.target.value)} 
                          placeholder="+1 234 567 8900"
                          required 
                        />
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="form-label small fw-semibold text-muted">Government ID Proof (PDF/Image)</label>
                      <div className="d-flex align-items-center gap-3">
                        {formData.representative.idProofUrl && (
                          <div className="d-flex align-items-center gap-2 text-success small">
                            <FiFileText size={20} /> ID File Loaded
                          </div>
                        )}
                        <label className="btn btn-outline-secondary d-flex align-items-center gap-2">
                          <FiUpload /> Choose ID File (under 1MB)
                          <input 
                            type="file" 
                            accept="application/pdf,image/*" 
                            style={{ display: 'none' }} 
                            onChange={(e) => handleFileUpload(e, (res) => handleNestedChange('representative', 'idProofUrl', res))}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between mt-4">
                      <button type="button" className="btn btn-light d-flex align-items-center gap-2" onClick={handleBack}>
                        <FiArrowLeft /> Back
                      </button>
                      <button type="button" className="btn btn-primary d-flex align-items-center gap-2 py-2 px-4" onClick={handleNext}>
                        Next Step <FiArrowRight />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <h5 className="fw-bold mb-4">4. Hosting Intent Declaration</h5>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold text-muted">Why do you want to organize a JobFest on Hirovate? *</label>
                      <textarea 
                        className="form-control" 
                        rows="3"
                        value={formData.intent.why} 
                        onChange={(e) => handleNestedChange('intent', 'why', e.target.value)} 
                        placeholder="State your main goals..."
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold text-muted d-block">Have you organized recruitment drives or placement events before?</label>
                      <div className="form-check form-check-inline">
                        <input 
                          className="form-check-input" 
                          type="radio" 
                          name="prevOrg" 
                          id="prevOrgYes" 
                          checked={formData.intent.organizedBefore === true}
                          onChange={() => handleNestedChange('intent', 'organizedBefore', true)}
                        />
                        <label className="form-check-label" htmlFor="prevOrgYes">Yes</label>
                      </div>
                      <div className="form-check form-check-inline">
                        <input 
                          className="form-check-input" 
                          type="radio" 
                          name="prevOrg" 
                          id="prevOrgNo" 
                          checked={formData.intent.organizedBefore === false}
                          onChange={() => handleNestedChange('intent', 'organizedBefore', false)}
                        />
                        <label className="form-check-label" htmlFor="prevOrgNo">No</label>
                      </div>
                    </div>

                    {formData.intent.organizedBefore && (
                      <div className="mb-3">
                        <label className="form-label small fw-semibold text-muted">Describe your past event experience</label>
                        <textarea 
                          className="form-control" 
                          rows="2"
                          value={formData.intent.pastExperience} 
                          onChange={(e) => handleNestedChange('intent', 'pastExperience', e.target.value)} 
                          placeholder="Scale, companies hosted, dates..."
                        />
                      </div>
                    )}

                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label small fw-semibold text-muted">Expected scale (Number of candidates)</label>
                        <input 
                          type="number" 
                          className="form-control" 
                          value={formData.intent.expectedStudents} 
                          onChange={(e) => handleNestedChange('intent', 'expectedStudents', e.target.value)} 
                          placeholder="e.g. 500"
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label small fw-semibold text-muted">Expected scale (Number of companies)</label>
                        <input 
                          type="number" 
                          className="form-control" 
                          value={formData.intent.expectedCompanies} 
                          onChange={(e) => handleNestedChange('intent', 'expectedCompanies', e.target.value)} 
                          placeholder="e.g. 30"
                        />
                      </div>
                    </div>

                    <div className="d-flex justify-content-between mt-5">
                      <button type="button" className="btn btn-light d-flex align-items-center gap-2" onClick={handleBack}>
                        <FiArrowLeft /> Back
                      </button>
                      <button type="submit" className="btn btn-success d-flex align-items-center gap-2 py-2 px-5 fw-bold" disabled={loading}>
                        {loading ? 'Submitting...' : 'Submit Profile Wizard'} <FiCheck />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfileWizard;
