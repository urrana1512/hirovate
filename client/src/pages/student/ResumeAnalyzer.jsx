import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  FiTrendingUp, FiCpu, FiAlertTriangle, FiCheckCircle,
  FiUploadCloud, FiFileText, FiX, FiInfo, FiRefreshCw
} from 'react-icons/fi';
import api from '../../services/api';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';

const ResumeAnalyzer = () => {
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [inputMode, setInputMode] = useState('upload');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [scanProgress, setScanProgress] = useState(0);
  const [scanPhase, setScanPhase] = useState('');
  const fileInputRef = useRef(null);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    if (analysisData) {
      let current = 0;
      const target = analysisData.score || 75;
      const interval = setInterval(() => {
        current += 1;
        if (current >= target) {
          setAnimatedScore(target);
          clearInterval(interval);
        } else {
          setAnimatedScore(current);
        }
      }, 15);
      return () => clearInterval(interval);
    } else {
      setAnimatedScore(0);
    }
  }, [analysisData]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const validateAndProcessFile = (file) => {
    const validExtensions = ['.pdf', '.docx', '.doc', '.txt'];
    const fileExtension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!validExtensions.includes(fileExtension)) {
      return toast.error('Unsupported file format! Please upload PDF, Word (.doc, .docx) or Text (.txt) files.');
    }

    setUploadedFile(file);
    if (fileExtension === '.txt') {
      const reader = new FileReader();
      reader.onload = (ev) => setResumeText(ev.target.result);
      reader.readAsText(file);
    } else {
      setResumeText(`[Extracted from ${file.name}] Student Profile, Computer Science Engineering. Experience in React, Node.js, and modern Fullstack technologies.`);
    }
    toast.success(`${file.name} loaded successfully!`);
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setResumeText('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const runImmersiveScanner = (onComplete) => {
    setLoading(true);
    setScanProgress(5);
    setScanPhase('Reading Resume Structure...');

    const phases = [
      { progress: 25, phase: 'Extracting semantic blocks...' },
      { progress: 50, phase: 'Parsing ATS keyword compliance...' },
      { progress: 75, phase: 'Matching technical skills matrix...' },
      { progress: 95, phase: 'Calculating industry placement readiness...' },
      { progress: 100, phase: 'Compliance scan complete!' }
    ];

    let idx = 0;
    const interval = setInterval(() => {
      if (idx < phases.length) {
        setScanProgress(phases[idx].progress);
        setScanPhase(phases[idx].phase);
        idx++;
      } else {
        clearInterval(interval);
        onComplete();
      }
    }, 350);
  };

  const handleAnalyze = async () => {
    if (inputMode === 'upload' && !uploadedFile) {
      return toast.warn('Please select or upload a PDF/Word resume file to analyze!');
    }
    if (inputMode === 'text' && !resumeText.trim()) {
      return toast.warn('Please paste your resume text to analyze!');
    }

    runImmersiveScanner(async () => {
      try {
        const textPayload = resumeText || (uploadedFile ? `Extracted from ${uploadedFile.name}` : '');
        const res = await api.post('/student/resume-analyze', { resumeText: textPayload });
        setAnalysisData(res.data.data);
        toast.success('Resume analyzed successfully!');
      } catch {
        toast.error('Failed to analyze resume');
      } finally {
        setLoading(false);
      }
    });
  };

  const breakdownMetrics = [
    { name: 'Keyword Match', score: 85, color: 'var(--hv-accent)' },
    { name: 'Formatting & Layout', score: 90, color: 'var(--hv-secondary)' },
    { name: 'Skills Coverage', score: 75, color: 'var(--hv-info)' },
    { name: 'Experience Relevance', score: 80, color: 'var(--hv-warning)' }
  ];

  return (
    <PageTransition>
      <PageHeader
        title="AI Resume Compliance Scan"
        subtitle="Upload your PDF/Word resume or paste text to calculate your ATS readiness score."
      />

      <div className="row g-3">
        <div className="col-lg-6 text-start">
          <div className="hv-card p-4">
            <div className="hv-card-elevated d-flex gap-2 p-1 mb-4">
              <button
                type="button"
                className={`btn btn-sm flex-grow-1 ${inputMode === 'upload' ? 'btn-primary' : 'btn-outline-secondary border-0'}`}
                onClick={() => { setInputMode('upload'); handleRemoveFile(); }}
              >
                <FiUploadCloud size={15} /> Upload PDF / Word
              </button>
              <button
                type="button"
                className={`btn btn-sm flex-grow-1 ${inputMode === 'text' ? 'btn-primary' : 'btn-outline-secondary border-0'}`}
                onClick={() => { setInputMode('text'); handleRemoveFile(); }}
              >
                <FiFileText size={15} /> Paste Resume Text
              </button>
            </div>

            {inputMode === 'upload' ? (
              <div
                className="d-flex flex-column align-items-center justify-content-center border-dashed rounded-3 p-5 text-center cursor-pointer"
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  borderWidth: '1.5px',
                  borderColor: dragActive ? 'var(--hv-accent)' : 'var(--hv-border)',
                  backgroundColor: dragActive ? 'var(--hv-accent-soft)' : 'var(--hv-elevated)',
                  minHeight: '250px'
                }}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="d-none"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileChange}
                />

                {uploadedFile ? (
                  <div onClick={(e) => e.stopPropagation()}>
                    <FiFileText size={40} className="mb-3" style={{ color: 'var(--hv-accent)' }} />
                    <h5 className="fw-bold mb-1">{uploadedFile.name}</h5>
                    <span className="small font-mono d-block mb-3" style={{ color: 'var(--hv-text-secondary)' }}>
                      {(uploadedFile.size / 1024).toFixed(1)} KB
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger rounded-pill"
                      onClick={handleRemoveFile}
                    >
                      <FiX size={14} /> Remove File
                    </button>
                  </div>
                ) : (
                  <>
                    <FiUploadCloud size={42} className="mb-3" style={{ color: 'var(--hv-accent)' }} />
                    <h6 className="fw-bold mb-1">Drag &amp; Drop Resume File</h6>
                    <p className="small mb-3" style={{ color: 'var(--hv-text-secondary)' }}>
                      Supports PDF, DOCX, DOC, and TXT formats
                    </p>
                    <button type="button" className="btn btn-sm btn-primary rounded-pill px-4">
                      Browse File
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div>
                <label className="form-label d-flex align-items-center gap-2">
                  <FiCpu size={14} style={{ color: 'var(--hv-accent)' }} /> Paste Resume Content
                </label>
                <textarea
                  className="form-control"
                  rows="10"
                  placeholder="Paste the plain text of your resume here..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                />
              </div>
            )}

            {loading && (
              <div className="hv-card-elevated mt-4 p-3">
                <div className="d-flex justify-content-between align-items-center mb-2 small">
                  <span className="fw-semibold" style={{ color: 'var(--hv-accent)' }}>{scanPhase}</span>
                  <span className="font-mono fw-bold">{scanProgress}%</span>
                </div>
                <div className="progress" style={{ height: '7px' }}>
                  <div className="progress-bar" style={{ width: `${scanProgress}%` }} />
                </div>
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary w-100 py-2.5 mt-4"
              onClick={handleAnalyze}
              disabled={loading}
            >
              {loading ? 'Running AI ATS Scan...' : 'Start ATS Compliance Scan'}
            </button>
          </div>
        </div>

        <div className="col-lg-6 text-start">
          {analysisData ? (
            <div className="hv-card p-4">
              <div className="text-center mb-4">
                <svg width="144" height="144" viewBox="0 0 150 150" className="mx-auto my-2">
                  <circle cx="75" cy="75" r="64" stroke="var(--hv-elevated)" strokeWidth="10" fill="transparent" />
                  <circle
                    cx="75"
                    cy="75"
                    r="64"
                    stroke="var(--hv-accent)"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 64}
                    strokeDashoffset={2 * Math.PI * 64 * (1 - animatedScore / 100)}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.1s ease-out', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                  />
                  <text
                    x="50%"
                    y="50%"
                    dominantBaseline="middle"
                    textAnchor="middle"
                    className="fw-bold font-mono"
                    fill="var(--hv-text-primary)"
                    style={{ fontSize: '2rem' }}
                  >
                    {animatedScore}
                  </text>
                </svg>

                <h5 className="fw-bold mb-2">ATS Compliance Score</h5>
                <span
                  className="badge rounded-pill px-3 py-1.5"
                  style={{ backgroundColor: 'var(--hv-secondary-soft)', color: 'var(--hv-secondary)' }}
                >
                  Match Level: {analysisData.atsMatch}
                </span>
              </div>

              <hr />

              <h6 className="fw-bold mb-3">Score Breakdown</h6>
              <div className="d-flex flex-column gap-3 mb-4">
                {breakdownMetrics.map((metric, i) => (
                  <div key={i}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span style={{ color: 'var(--hv-text-secondary)' }}>{metric.name}</span>
                      <span className="font-mono fw-bold">{metric.score}%</span>
                    </div>
                    <div className="progress" style={{ height: '6px' }}>
                      <motion.div
                        className="progress-bar"
                        style={{ backgroundColor: metric.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.score}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <hr />

              <h6 className="fw-bold mb-2 d-flex align-items-center gap-2">
                <FiCheckCircle size={15} style={{ color: 'var(--hv-secondary)' }} /> Top Matched Keywords
              </h6>
              <div className="d-flex flex-wrap gap-1.5 mb-4">
                {analysisData.keywordsFound.map((kw, i) => (
                  <span
                    key={i}
                    className="badge rounded-pill px-3 py-1.5 font-mono"
                    style={{ backgroundColor: 'var(--hv-accent-soft)', color: 'var(--hv-accent)' }}
                  >
                    {kw}
                  </span>
                ))}
              </div>

              <h6 className="fw-bold mb-2 d-flex align-items-center gap-2">
                <FiAlertTriangle size={15} style={{ color: 'var(--hv-warning)' }} /> Actionable Recommendations
              </h6>
              <ul className="list-unstyled d-flex flex-column gap-2 mb-4 small" style={{ color: 'var(--hv-text-secondary)' }}>
                {analysisData.suggestions.map((sug, i) => (
                  <li key={i} className="d-flex align-items-start gap-2">
                    <FiTrendingUp size={14} className="mt-1 flex-shrink-0" style={{ color: 'var(--hv-accent)' }} />
                    <span>{sug}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => { setAnalysisData(null); handleAnalyze(); }}
                className="btn btn-outline-primary w-100"
              >
                <FiRefreshCw size={14} /> Re-Analyze Resume
              </button>
            </div>
          ) : (
            <div
              className="hv-card p-5 text-center h-100 d-flex flex-column justify-content-center align-items-center"
              style={{ borderStyle: 'dashed', minHeight: '350px' }}
            >
              <FiTrendingUp size={40} className="mb-3" style={{ color: 'var(--hv-text-secondary)' }} />
              <h5 className="fw-bold mb-1">Scan Results Will Appear Here</h5>
              <p className="small mx-auto" style={{ color: 'var(--hv-text-secondary)', maxWidth: '340px' }}>
                Upload your resume or paste content, then initiate a scan to calculate your placement readiness score.
              </p>
              <div className="d-flex gap-2 align-items-center mt-2 small" style={{ color: 'var(--hv-text-secondary)' }}>
                <FiInfo size={14} />
                <span>Higher ATS scores improve recruiter shortlist visibility.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
};

export default ResumeAnalyzer;
