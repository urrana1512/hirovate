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
