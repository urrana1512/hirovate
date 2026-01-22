import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiBook, FiAward, FiFileText, FiLink, FiShield, FiPlus, FiTrash2 } from 'react-icons/fi';

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [educations, setEducations] = useState([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/student/profile');
        setProfile(res.data.data);
        setEducations(res.data.data.educations || []);
        setFormData({
          salutation: res.data.data.salutation || '',
          firstName: res.data.data.firstName || '',
          lastName: res.data.data.lastName || '',
          contactNumber: res.data.data.contactNumber || '',
          email: res.data.data.email || '',
          dob: res.data.data.dob || '',
          gender: res.data.data.gender || '',
          state: res.data.data.addressDetails?.state || '',
          city: res.data.data.addressDetails?.city || '',
          area: res.data.data.addressDetails?.area || '',
          pincode: res.data.data.addressDetails?.pincode || '',
          address: res.data.data.addressDetails?.address || '',
          skills: res.data.data.skills?.join(', ') || '',
          resumeUrl: res.data.data.resumeUrl || '',
          githubUrl: res.data.data.socialLinks?.github || '',
          linkedinUrl: res.data.data.socialLinks?.linkedin || '',
          portfolioUrl: res.data.data.socialLinks?.portfolio || '',
          profileImageUrl: res.data.data.profileImageUrl || ''
        });
      } catch (error) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedExtensions = /(\.pdf|\.doc|\.docx)$/i;
    if (!allowedExtensions.exec(file.name)) {
      toast.error('Only PDF or Word document (.doc, .docx) files are allowed!');
      e.target.value = '';
      return;
    }

    if (file.size > 1024 * 1024) {
      toast.error('File size must be strictly under 1MB!');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData(prev => ({
        ...prev,
        resumeUrl: reader.result
      }));
      toast.success(`Resume "${file.name}" successfully validated and uploaded! (Under 1MB limit check passed)`);
    };
    reader.readAsDataURL(file);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedExtensions = /(\.jpg|\.jpeg|\.png)$/i;
    if (!allowedExtensions.exec(file.name)) {
      toast.error('Only JPG, JPEG, or PNG images are allowed!');
      e.target.value = '';
      return;
    }

    if (file.size > 1024 * 1024) {
      toast.error('Image size must be strictly under 1MB!');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData(prev => ({
        ...prev,
        profileImageUrl: reader.result
      }));
    };
    reader.readAsDataURL(file);
    toast.success('Image loaded successfully!');
  };

  const handlePreviewResume = (resumeDataUrl) => {
    if (!resumeDataUrl) return;
    
    if (resumeDataUrl.startsWith('data:')) {
      try {
        const parts = resumeDataUrl.split(',');
        const mime = parts[0].match(/:(.*?);/)[1];
        const bstr = atob(parts[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while(n--){
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
      } catch (e) {
        window.open(resumeDataUrl, '_blank');
      }
    } else {
      window.open(resumeDataUrl, '_blank');
    }
  };

  const handleAddEducation = () => {
    setEducations([...educations, { degree: '', school: '', year: new Date().getFullYear(), scoreType: 'CGPA', scoreValue: '' }]);
  };

  const handleRemoveEducation = (index) => {
    setEducations(educations.filter((_, i) => i !== index));
  };

  const handleEducationChange = (index, field, value) => {
    const updated = [...educations];
    updated[index] = { ...updated[index], [field]: value };
    setEducations(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedData = {
        ...formData,
        salutation: formData.salutation,
        firstName: formData.firstName,
        lastName: formData.lastName,
        contactNumber: formData.contactNumber,
        email: formData.email,
        dob: formData.dob,
        gender: formData.gender,
        profileImageUrl: formData.profileImageUrl,
        addressDetails: {
          state: formData.state,
          city: formData.city,
          area: formData.area,
          pincode: formData.pincode,
          address: formData.address
        },
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
        socialLinks: {
          github: formData.githubUrl,
          linkedin: formData.linkedinUrl,
          portfolio: formData.portfolioUrl
        },
        educations
      };
      
      const res = await api.put('/student/profile', updatedData);
      setProfile(res.data.data);
      setEditMode(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  if (loading) {
    return (
      <PageTransition>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-primary mb-1">My Profile</h2>
          <p className="text-muted mb-0">Manage your personal and academic information.</p>
        </div>
        <button 
          className={`btn ${editMode ? 'btn-outline-danger' : 'btn-primary'}`} 
          onClick={() => setEditMode(!editMode)}
        >
          {editMode ? 'Cancel Edit' : 'Edit Profile'}
        </button>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="premium-card p-4 text-center">
            {!editMode ? (
              <img 
                src={profile?.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.user?.name || 'User')}&background=2b5c8f&color=fff&size=120`} 
                alt="Profile" 
                className="rounded-circle mb-3 border border-4 border-light shadow-sm shadow"
                style={{ width: '120px', height: '120px', objectFit: 'cover' }}
              />
            ) : (
              <div className="position-relative d-inline-block">
                <img 
                  src={formData.profileImageUrl || profile?.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.user?.name || 'User')}&background=2b5c8f&color=fff&size=120`} 
                  alt="Profile" 
                  className="rounded-circle mb-3 border border-4 border-light shadow-sm"
                  style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                />
                <label 
                  className="btn btn-sm btn-primary rounded-circle position-absolute bottom-0 end-0 mb-3 d-flex align-items-center justify-content-center" 
                  style={{ width: 32, height: 32, cursor: 'pointer', padding: 0 }}
                  title="Change Profile Image"
                >
                  <span style={{ fontSize: '1.2rem', lineHeight: '28px', fontWeight: 'bold' }}>+</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="d-none" 
                    onChange={handleImageChange} 
                  />
                </label>
              </div>
            )}
            <h4 className="fw-bold mb-1">{profile?.user?.name}</h4>
            <p className="text-muted mb-3">{profile?.salutation || ''} {profile?.firstName || 'Student'} {profile?.lastName || ''}</p>
            
            <div className="d-flex justify-content-center gap-2 mb-4">
              {profile?.socialLinks?.linkedin && (
                <a href={profile.socialLinks.linkedin} target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm rounded-circle" style={{ width: 36, height: 36, padding: 0, display: 'flex', alignItems:'center', justifyContent:'center' }}>in</a>
              )}
              {profile?.socialLinks?.github && (
                <a href={profile.socialLinks.github} target="_blank" rel="noreferrer" className="btn btn-outline-dark btn-sm rounded-circle" style={{ width: 36, height: 36, padding: 0, display: 'flex', alignItems:'center', justifyContent:'center' }}>gh</a>
              )}
            </div>

            <hr />
            
            <div className="text-start mt-4">
              <h6 className="fw-bold mb-3">Profile Strength</h6>
              <div className="progress mb-2" style={{ height: 10 }}>
                <div className="progress-bar bg-success" style={{ width: `${profile?.profileCompletionPercentage || 10}%` }}></div>
              </div>
              <p className="small text-muted">{profile?.profileCompletionPercentage || 10}% Complete</p>
            </div>
          </div>

          <div className="hv-card p-4 mt-4" style={{ borderColor: 'var(--hv-accent)' }}>
            <h5 className="fw-bold mb-3 text-primary d-flex align-items-center gap-2">
              <FiShield className="text-primary"/> Hirovate Credentials
            </h5>
            <div className="mb-3">
              <span className="text-muted small d-block">Course Enrolled</span>
              <span className="fw-bold text-dark">{profile?.courseName || 'Python Full Stack Development (Hirovate)'}</span>
            </div>
            <div>
              <span className="text-muted small d-block mb-1">Hirovate Performance Grade</span>
              <span className="badge bg-success px-3 py-2 rounded fw-bold text-uppercase" style={{ fontSize: '0.9rem' }}>
                {profile?.courseGrade || 'A+ Grade'}
              </span>
            </div>
            <small className="text-muted d-block mt-3 border-top pt-2" style={{ fontSize: '0.75rem' }}>
              * Credentials managed directly by Hirovate Placement Authority and cannot be modified by students.
            </small>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="premium-card p-4">
            <h5 className="fw-bold mb-4 text-primary"><FiAward className="me-1"/> Student Placements Dossier</h5>
            
            {!editMode ? (
              <div className="row g-3">
                <div className="col-md-2">
                  <p className="text-muted small mb-1">Salutation</p>
                  <p className="fw-semibold text-dark">{profile?.salutation || 'Mr.'}</p>
                </div>
                <div className="col-md-5">
                  <p className="text-muted small mb-1">First Name</p>
                  <p className="fw-semibold text-dark">{profile?.firstName || 'Not specified'}</p>
                </div>
                <div className="col-md-5">
                  <p className="text-muted small mb-1">Last Name</p>
                  <p className="fw-semibold text-dark">{profile?.lastName || 'Not specified'}</p>
                </div>
                <div className="col-md-6">
                  <p className="text-muted small mb-1">Contact Number</p>
                  <p className="fw-semibold text-dark">{profile?.contactNumber || 'Not specified'}</p>
                </div>
                <div className="col-md-6">
                  <p className="text-muted small mb-1">Email ID</p>
                  <p className="fw-semibold text-dark">{profile?.email || 'Not specified'}</p>
                </div>
                <div className="col-md-6">
                  <p className="text-muted small mb-1">Date of Birth</p>
                  <p className="fw-semibold text-dark">{profile?.dob || 'Not specified'}</p>
                </div>
                <div className="col-md-6">
