import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  FiClock, FiMapPin, FiUser, FiInfo, FiVolume2,
  FiPhoneCall, FiPhoneOff, FiCheckCircle, FiAlertCircle
} from 'react-icons/fi';
import api from '../../services/api';
import { socket } from '../../services/socket';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';

const StudentLiveQueue = () => {
  const [liveQueue, setLiveQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  // Call simulator states
  const [incomingCall, setIncomingCall] = useState(false);
  const [callActive, setCallActive] = useState(false);
  const [callerName] = useState('Hirovate Voice Desk');
  const [callMessage, setCallMessage] = useState('');

  const lastStatusRef = useRef('');

  const triggerVoiceCall = useCallback((textMessage) => {
    setCallMessage(textMessage);
    setIncomingCall(true);

    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      osc.start();
      setTimeout(() => osc.stop(), 800);
    } catch {
      // Browser interaction policy fallback
    }
  }, []);

  const fetchStudentQueue = useCallback(async () => {
    try {
      const res = await api.get('/queue/student');
      setLiveQueue(res.data.data);

      const notifRes = await api.get('/queue/notifications');
      setNotifications(notifRes.data.data || []);

      if (res.data.data) {
        const participant = res.data.data.participant;
        const status = participant.interviewStatus;

        if (status !== lastStatusRef.current) {
          if (status === 'turn_near') {
            triggerVoiceCall(
              `Hello ${participant.studentProfile?.firstName || 'Student'}, your interview turn for ${res.data.data.queue?.company?.companyName} - ${res.data.data.queue?.job?.title} is coming soon. Please be present at your allocated venue: ${res.data.data.queue?.venue}. Thank you for using Hirovate.`
            );
          } else if (status === 'current') {
            triggerVoiceCall(
              `Hello ${participant.studentProfile?.firstName || 'Student'}, your interview turn has arrived! Please report immediately at the interview venue: ${res.data.data.queue?.venue}.`
            );
          }
          lastStatusRef.current = status;
        }
      }
    } catch (err) {
      console.error('Failed to load live student queue drive:', err);
    } finally {
      setLoading(false);
    }
  }, [triggerVoiceCall]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      if (active) await fetchStudentQueue();
    };
    init();

    socket.on('queue_updated', () => {
      fetchStudentQueue();
    });

    return () => {
      active = false;
      socket.off('queue_updated');
    };
  }, [fetchStudentQueue]);

  const handleAcceptCall = () => {
    setIncomingCall(false);
    setCallActive(true);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(callMessage);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const enVoice = voices.find((v) => v.lang.includes('en') && v.name.includes('Google'));
      if (enVoice) utterance.voice = enVoice;

      utterance.onend = () => setCallActive(false);
      window.speechSynthesis.speak(utterance);
    } else {
      toast.info('AI Announcement: ' + callMessage);
      setTimeout(() => setCallActive(false), 5000);
    }
  };

  const handleDeclineCall = () => {
    setIncomingCall(false);
    setCallActive(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    toast.info('Simulated Call Dismissed.');
  };

  if (loading) {
    return (
      <PageTransition>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <div className="spinner-border text-primary" role="status" />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      {/* Incoming Simulated Call Overlay */}
      <AnimatePresence>
        {incomingCall && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
            style={{ zIndex: 1080, backgroundColor: 'var(--hv-backdrop)' }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="hv-card p-4 text-center shadow-lg"
              style={{ width: '340px', backgroundColor: 'var(--hv-card)', borderColor: 'var(--hv-accent)' }}
            >
              <div
                className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center animate-pulse"
                style={{
                  width: '72px',
                  height: '72px',
                  backgroundColor: 'var(--hv-accent-soft)',
                  color: 'var(--hv-accent)',
                  border: '2px solid var(--hv-accent)'
                }}
              >
                <FiPhoneCall size={28} />
              </div>
              <h5 className="fw-bold mb-1">{callerName}</h5>
              <p className="small mb-3" style={{ color: 'var(--hv-text-secondary)' }}>
                Live Smart Voice Announcement
              </p>

              <div className="hv-card-elevated p-3 mb-4 text-start small" style={{ color: 'var(--hv-text-secondary)' }}>
                <FiInfo className="me-1" style={{ color: 'var(--hv-info)' }} />
                Incoming interview turn alert for your active placement drive.
              </div>

              <div className="d-flex justify-content-around">
                <button
                  type="button"
                  className="btn btn-danger rounded-circle"
                  style={{ width: '56px', height: '56px' }}
                  onClick={handleDeclineCall}
                  aria-label="Decline call"
                >
                  <FiPhoneOff size={20} />
                </button>
                <button
                  type="button"
