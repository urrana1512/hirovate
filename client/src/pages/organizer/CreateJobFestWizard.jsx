import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { FiArrowRight, FiArrowLeft, FiCheck, FiCalendar, FiMapPin, FiSettings, FiBriefcase } from 'react-icons/fi';

const CreateJobFestWizard = ({ jobFest, onCancel, onSuccess }) => {
  const isEdit = !!jobFest;
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: jobFest?.title || '',
    description: jobFest?.description || '',
    category: jobFest?.category || 'Multi-Industry',
    coverBannerUrl: jobFest?.coverBannerUrl || '',
    venueName: jobFest?.venueName || '',
    address: jobFest?.address || '',
    city: jobFest?.city || '',
    state: jobFest?.state || '',
    mode: jobFest?.mode || 'In-person',
    startDate: jobFest?.startDate ? new Date(jobFest.startDate).toISOString().split('T')[0] : '',
    endDate: jobFest?.endDate ? new Date(jobFest.endDate).toISOString().split('T')[0] : '',
    timeSlots: jobFest?.timeSlots || ['09:00 AM - 05:00 PM'],
    eligibility: {
      courses: jobFest?.eligibility?.courses || [],
      years: jobFest?.eligibility?.years || [],
      minCriteria: jobFest?.eligibility?.minCriteria || ''
    },
    capacity: {
      maxStudents: jobFest?.capacity?.maxStudents || 500,
      maxCompanies: jobFest?.capacity?.maxCompanies || 50
    },
    companySettings: {
      deadline: jobFest?.companySettings?.deadline ? new Date(jobFest.companySettings.deadline).toISOString().split('T')[0] : '',
      feeAmount: jobFest?.companySettings?.feeAmount || 0,
      paymentTerms: jobFest?.companySettings?.paymentTerms || '',
      offerings: jobFest?.companySettings?.offerings || []
    }
  });

  const [loading, setLoading] = useState(false);

  const categories = ['IT & Software', 'Core Engineering', 'Management & Sales', 'Healthcare', 'Multi-Industry', 'Other'];
  const coursesList = ['B.Tech / B.E.', 'MCA', 'BCA', 'MBA', 'B.Sc / M.Sc', 'Diploma', 'All Graduates'];
  const yearsList = [2024, 2025, 2026, 2027];
  const offeringsList = ['Booth Space', 'Interview Rooms', 'Catering / Lunch', 'WiFi Access', 'Volunteer Support', 'AV / Projector Equipment'];

  const handleInputChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleNestedChange = (parent, field, val) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: val
      }
    }));
  };

  const handleCheckboxListChange = (parent, field, val, checked) => {
    const list = [...formData[parent][field]];
    if (checked) {
      list.push(val);
    } else {
      const idx = list.indexOf(val);
      if (idx > -1) list.splice(idx, 1);
    }
    handleNestedChange(parent, field, list);
  };

  const handleBannerUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      return toast.error('Banner size must be under 1MB!');
    }
    const reader = new FileReader();
    reader.onload = () => {
      handleInputChange('coverBannerUrl', reader.result);
      toast.success('Cover banner updated!');
    };
    reader.readAsDataURL(file);
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.title || !formData.description) return toast.error('Please enter title and description');
    } else if (step === 2) {
      if (!formData.venueName || !formData.address || !formData.city || !formData.state || !formData.startDate || !formData.endDate) {
        return toast.error('Please complete all location & schedule details');
      }
    }
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = async (submitStatus) => {
    setLoading(true);
    try {
      const payload = {
        ...formData,
        status: submitStatus
      };

      let res;
      if (isEdit) {
        res = await api.put(`/organizer/jobfests/${jobFest._id}`, payload);
        toast.success('JobFest updated successfully!');
      } else {
        res = await api.post('/organizer/jobfests', payload);
        toast.success(submitStatus === 'Pending Approval' ? 'JobFest submitted for Admin approval!' : 'JobFest draft saved!');
      }
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save JobFest');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="premium-card p-4 p-md-5">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-main mb-0">{isEdit ? 'Edit JobFest Details' : 'Create a New JobFest'}</h4>
        <button className="btn btn-sm btn-outline-secondary" onClick={onCancel}>Cancel</button>
      </div>

      {/* Steps indicators */}
      <div className="d-flex justify-content-between align-items-center mb-4 small text-muted">
        <div className={`fw-semibold ${step >= 1 ? 'text-primary' : ''}`}>1. Details</div>
        <div className="border-top flex-grow-1 mx-2" />
        <div className={`fw-semibold ${step >= 2 ? 'text-primary' : ''}`}>2. Venue & Date</div>
        <div className="border-top flex-grow-1 mx-2" />
        <div className={`fw-semibold ${step >= 3 ? 'text-primary' : ''}`}>3. Eligibility</div>
        <div className="border-top flex-grow-1 mx-2" />
        <div className={`fw-semibold ${step >= 4 ? 'text-primary' : ''}`}>4. Companies</div>
        <div className="border-top flex-grow-1 mx-2" />
        <div className={`fw-semibold ${step >= 5 ? 'text-primary' : ''}`}>5. Preview</div>
      </div>

      {/* Stepper Form */}
      <form onSubmit={(e) => e.preventDefault()}>
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">JobFest Title *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.title} 
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="e.g. Annual Tech JobFest 2026"
                  required
                />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Category Theme</label>
                  <select 
                    className="form-select" 
                    value={formData.category} 
                    onChange={(e) => handleInputChange('category', e.target.value)}
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Cover Banner Image</label>
                  <input type="file" className="form-control" accept="image/*" onChange={handleBannerUpload} />
                </div>
              </div>

              {formData.coverBannerUrl && (
                <div className="mb-3">
                  <img 
                    src={formData.coverBannerUrl} 
                    alt="Cover preview" 
                    className="img-fluid rounded-3" 
                    style={{ maxHeight: '150px', width: '100%', objectFit: 'cover' }} 
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Event Description *</label>
                <textarea 
                  className="form-control" 
                  rows="5" 
                  value={formData.description} 
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe your event agenda, schedule highlights, and key expectations..."
                  required
                />
              </div>

              <div className="d-flex justify-content-end mt-4">
                <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={handleNext}>
                  Next <FiArrowRight />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Venue Name *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.venueName} 
                  onChange={(e) => handleInputChange('venueName', e.target.value)}
                  placeholder="e.g. Main Seminar Hall, Block C"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Full Address *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.address} 
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="e.g. 500 University Avenue"
                  required
                />
              </div>

              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label small fw-semibold text-muted">City *</label>
                  <input type="text" className="form-control" value={formData.city} onChange={(e) => handleInputChange('city', e.target.value)} required />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label small fw-semibold text-muted">State *</label>
                  <input type="text" className="form-control" value={formData.state} onChange={(e) => handleInputChange('state', e.target.value)} required />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label small fw-semibold text-muted">Event Mode</label>
                  <select className="form-select" value={formData.mode} onChange={(e) => handleInputChange('mode', e.target.value)}>
                    <option value="In-person">In-person</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Virtual">Virtual</option>
                  </select>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Start Date *</label>
                  <input type="date" className="form-control" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">End Date *</label>
                  <input type="date" className="form-control" value={formData.endDate} onChange={(e) => handleInputChange('endDate', e.target.value)} required />
                </div>
              </div>

              <div className="d-flex justify-content-between mt-4">
                <button type="button" className="btn btn-light" onClick={handleBack}><FiArrowLeft /> Back</button>
                <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={handleNext}>Next <FiArrowRight /></button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted d-block">Eligible Courses / Streams</label>
                <div className="row">
                  {coursesList.map(c => (
                    <div className="col-md-4 col-sm-6 mb-2" key={c}>
                      <div className="form-check">
                        <input 
                          className="form-check-input" 
                          type="checkbox" 
                          id={`course-${c}`}
                          checked={formData.eligibility.courses.includes(c)}
                          onChange={(e) => handleCheckboxListChange('eligibility', 'courses', c, e.target.checked)}
                        />
                        <label className="form-check-label small" htmlFor={`course-${c}`}>{c}</label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted d-block">Eligible Graduation Years</label>
                <div className="d-flex gap-4">
                  {yearsList.map(y => (
                    <div className="form-check" key={y}>
                      <input 
                        className="form-check-input" 
                        type="checkbox" 
                        id={`year-${y}`}
                        checked={formData.eligibility.years.includes(y)}
                        onChange={(e) => handleCheckboxListChange('eligibility', 'years', y, e.target.checked)}
                      />
                      <label className="form-check-label small" htmlFor={`year-${y}`}>{y}</label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Minimum Criteria (Optional)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.eligibility.minCriteria} 
                  onChange={(e) => handleNestedChange('eligibility', 'minCriteria', e.target.value)}
                  placeholder="e.g. CGPA >= 7.0, no active backlogs"
                />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Maximum Student Capacity</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={formData.capacity.maxStudents} 
                    onChange={(e) => handleNestedChange('capacity', 'maxStudents', parseInt(e.target.value) || 0)} 
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Maximum Company Capacity</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={formData.capacity.maxCompanies} 
                    onChange={(e) => handleNestedChange('capacity', 'maxCompanies', parseInt(e.target.value) || 0)} 
                  />
                </div>
              </div>

              <div className="d-flex justify-content-between mt-4">
                <button type="button" className="btn btn-light" onClick={handleBack}><FiArrowLeft /> Back</button>
                <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={handleNext}>Next <FiArrowRight /></button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Application Deadline for Companies *</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={formData.companySettings.deadline} 
                  onChange={(e) => handleNestedChange('companySettings', 'deadline', e.target.value)}
                  required 
                />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Participation Fee Amount (USD / INR)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={formData.companySettings.feeAmount} 
                    onChange={(e) => handleNestedChange('companySettings', 'feeAmount', parseFloat(e.target.value) || 0)} 
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Payment Terms / Details</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={formData.companySettings.paymentTerms} 
                    onChange={(e) => handleNestedChange('companySettings', 'paymentTerms', e.target.value)}
                    placeholder="e.g. Net 30, invoices will be sent"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted d-block font-weight-bold">What is offered to participating recruiters?</label>
                <div className="row">
                  {offeringsList.map(off => (
                    <div className="col-md-6 mb-2" key={off}>
                      <div className="form-check">
                        <input 
                          className="form-check-input" 
                          type="checkbox" 
                          id={`offer-${off}`}
                          checked={formData.companySettings.offerings.includes(off)}
                          onChange={(e) => handleCheckboxListChange('companySettings', 'offerings', off, e.target.checked)}
                        />
                        <label className="form-check-label small" htmlFor={`offer-${off}`}>{off}</label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="d-flex justify-content-between mt-4">
                <button type="button" className="btn btn-light" onClick={handleBack}><FiArrowLeft /> Back</button>
                <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={handleNext}>Next <FiArrowRight /></button>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div key="step5" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              <h5 className="fw-bold mb-3 text-main">Event Preview & Submission</h5>

              <div className="card bg-light border-0 p-4 mb-4">
                <div className="row">
                  <div className="col-md-8">
                    <h5 className="fw-bold text-dark">{formData.title || 'Untitled JobFest'}</h5>
                    <p className="text-muted small leading-relaxed">{formData.description}</p>
                    
                    <div className="d-flex flex-wrap gap-4 mt-3 text-dark small">
                      <span className="d-flex align-items-center gap-2"><FiCalendar className="text-primary" /> {formData.startDate} to {formData.endDate}</span>
                      <span className="d-flex align-items-center gap-2"><FiMapPin className="text-primary" /> {formData.venueName}, {formData.city}</span>
                    </div>

                    <div className="mt-4">
                      <span className="fw-bold text-muted small d-block mb-1">Eligible Courses & Years</span>
                      <span className="badge bg-secondary me-2">{formData.eligibility.courses.join(', ') || 'No course filter'}</span>
                      <span className="badge bg-secondary">{formData.eligibility.years.join(', ') || 'No year filter'}</span>
                    </div>
                  </div>
                  {formData.coverBannerUrl && (
                    <div className="col-md-4 mt-3 mt-md-0">
                      <img src={formData.coverBannerUrl} alt="Cover preview" className="img-fluid rounded border shadow-sm" style={{ maxHeight: '140px', objectFit: 'cover' }} />
                    </div>
                  )}
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center mt-5">
                <button type="button" className="btn btn-light" onClick={handleBack}><FiArrowLeft /> Back</button>
                
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-outline-secondary px-3 py-2 fw-semibold" onClick={() => handleSubmit('Draft')} disabled={loading}>
                    Save Draft
                  </button>
                  <button type="button" className="btn btn-success d-flex align-items-center gap-2 px-4 py-2 fw-bold" onClick={() => handleSubmit('Pending Approval')} disabled={loading}>
                    {loading ? 'Submitting...' : 'Submit for Admin Approval'} <FiCheck />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
};

export default CreateJobFestWizard;
