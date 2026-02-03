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
