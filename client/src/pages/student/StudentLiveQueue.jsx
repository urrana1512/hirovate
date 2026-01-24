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
                  className="btn btn-primary rounded-circle"
                  style={{ width: '56px', height: '56px' }}
                  onClick={handleAcceptCall}
                  aria-label="Accept voice alert"
                >
                  <FiVolume2 size={20} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Voice Banner */}
      {callActive && (
        <div
          className="hv-card p-3 mb-4 d-flex align-items-center justify-content-between gap-3"
          style={{ backgroundColor: 'var(--hv-secondary-soft)', borderColor: 'var(--hv-secondary)' }}
        >
          <div className="d-flex align-items-center gap-2">
            <FiVolume2 size={18} style={{ color: 'var(--hv-secondary)' }} />
            <span className="fw-semibold small">AI Smart Voice Announcement in progress...</span>
          </div>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleDeclineCall}>
            Stop
          </button>
        </div>
      )}

      <PageHeader
        title="Live Interview Queue"
        subtitle="Real-time queue position, estimated wait timer, and automated voice turn alerts."
        badge={liveQueue ? <StatusBadge status={liveQueue.participant.interviewStatus} pulse /> : null}
      />

      {!liveQueue ? (
        <EmptyState
          icon={<FiClock size={22} />}
          title="No Active Interview Drive Enrolled"
          description="You will appear here automatically once a recruiter starts the live queue for one of your applied roles."
        />
      ) : (
        <div className="row g-3">
          <div className="col-lg-8">
            {/* Queue Position Hero Card */}
            <div className="hv-card p-4 mb-3 text-start" style={{ borderLeft: '3px solid var(--hv-accent)' }}>
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <StatusBadge status={liveQueue.participant.interviewStatus} pulse />
                <span className="small font-mono" style={{ color: 'var(--hv-text-secondary)' }}>
                  Role: {liveQueue.queue?.job?.title}
                </span>
              </div>

              <div className="row align-items-center g-4">
                <div className="col-md-5 border-end">
                  <span className="small text-uppercase tracking-wider fw-semibold d-block mb-1" style={{ color: 'var(--hv-text-secondary)' }}>
                    Queue Position
                  </span>
                  <div className="font-mono fw-bold" style={{ fontSize: '3.5rem', lineHeight: 1, color: 'var(--hv-accent)' }}>
                    #{liveQueue.participant.queuePosition > 0 ? liveQueue.participant.queuePosition : '—'}
                  </div>
                  <p className="small mt-2 mb-0" style={{ color: 'var(--hv-text-secondary)' }}>
                    {liveQueue.aheadCount > 0
                      ? `${liveQueue.aheadCount} candidate${liveQueue.aheadCount > 1 ? 's' : ''} ahead of you`
                      : liveQueue.participant.interviewStatus === 'current'
                        ? 'Your turn now — report immediately to the venue.'
                        : 'You are next in line.'}
                  </p>
                </div>

                <div className="col-md-7">
                  <div className="d-flex flex-column gap-3">
                    <div className="d-flex align-items-center gap-3">
                      <div className="hv-icon-box" style={{ backgroundColor: 'var(--hv-accent-soft)', color: 'var(--hv-accent)' }}>
                        <FiClock size={17} />
                      </div>
                      <div>
                        <span className="small d-block" style={{ color: 'var(--hv-text-secondary)' }}>Estimated Wait</span>
                        <span className="fw-bold font-mono">{liveQueue.estimatedWaitMinutes} Minutes</span>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-3">
                      <div className="hv-icon-box" style={{ backgroundColor: 'var(--hv-secondary-soft)', color: 'var(--hv-secondary)' }}>
                        <FiMapPin size={17} />
                      </div>
                      <div>
                        <span className="small d-block" style={{ color: 'var(--hv-text-secondary)' }}>Interview Venue</span>
                        <span className="fw-bold">{liveQueue.queue?.venue}</span>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-3">
                      <div className="hv-icon-box" style={{ backgroundColor: 'var(--hv-info-soft)', color: 'var(--hv-info)' }}>
                        <FiUser size={17} />
                      </div>
                      <div>
                        <span className="small d-block" style={{ color: 'var(--hv-text-secondary)' }}>Company Host</span>
                        <span className="fw-bold">{liveQueue.queue?.company?.companyName}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-top">
                <div className="d-flex justify-content-between small mb-1.5" style={{ color: 'var(--hv-text-secondary)' }}>
                  <span>Turn Proximity</span>
                  <span className="font-mono">{Math.max(10, 100 - liveQueue.participant.queuePosition * 10)}%</span>
                </div>
                <div className="progress" style={{ height: '7px' }}>
                  <div
                    className="progress-bar"
                    style={{ width: `${Math.max(10, 100 - liveQueue.participant.queuePosition * 10)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Voice Simulator Control */}
            <div className="hv-card p-3 mb-3 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
              <div className="d-flex align-items-center gap-2 small fw-semibold">
                <FiVolume2 size={17} style={{ color: 'var(--hv-accent)' }} />
                <span>Voice Turn Alert Preview</span>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={() =>
                  triggerVoiceCall(
                    `Testing Hirovate smart voice notification. Welcome, ${
                      liveQueue.participant.studentProfile?.firstName || 'Candidate'
                    }. Ready for live drive.`
                  )
                }
              >
                Test Voice Call Simulator
              </button>
            </div>

            {/* Live Placement Notifications */}
            <div className="hv-card p-4 text-start">
              <h5 className="fw-bold mb-3 fs-widget">Live Queue Notifications</h5>
              {notifications.length > 0 ? (
                <div className="d-flex flex-column gap-2">
                  {notifications.map((n) => (
                    <div key={n._id} className="hv-card-elevated p-3 d-flex align-items-start gap-3">
                      <span className="mt-0.5">
                        {n.type === 'turn_arrived' ? (
                          <FiAlertCircle size={17} style={{ color: 'var(--hv-danger)' }} />
                        ) : n.type === 'turn_near' ? (
                          <FiVolume2 size={17} style={{ color: 'var(--hv-warning)' }} />
                        ) : (
                          <FiCheckCircle size={17} style={{ color: 'var(--hv-secondary)' }} />
                        )}
                      </span>
                      <div className="flex-grow-1">
                        <div className="small fw-semibold">{n.message}</div>
                        <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--hv-text-secondary)' }}>
                          {new Date(n.sentAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="hv-card-elevated p-4 text-center small" style={{ color: 'var(--hv-text-secondary)' }}>
                  No notifications logged yet. Keep this tab open for live Socket.IO updates.
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="hv-card p-4 text-start h-100">
              <h5 className="fw-bold mb-3 fs-widget">Queue Instructions</h5>
              <ol className="small ps-3 mb-0 d-flex flex-column gap-3" style={{ color: 'var(--hv-text-secondary)' }}>
                <li>Keep this live tracker open during the Hirovate placement drive.</li>
                <li>Queue position and estimated wait times update automatically via Socket.IO without refreshing.</li>
                <li>When your turn reaches position #1, a simulated AI voice call alert will notify you.</li>
                <li>When your turn arrives, report immediately to <strong style={{ color: 'var(--hv-text-primary)' }}>{liveQueue.queue?.venue}</strong>.</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};

export default StudentLiveQueue;
