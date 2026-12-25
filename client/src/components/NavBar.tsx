import React from 'react';
import { Shield, Clock, Radio, Activity } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';

interface NavBarProps {
  title?: string;
  subtitle?: string;
  role?: string;
}

function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

const roleBadgeClass: Record<string, string> = {
  INSTRUCTOR: 'tac-badge tac-badge-amber',
  COMMANDER: 'tac-badge tac-badge-info',
  LAND: 'tac-badge tac-badge-online',
  AIR: 'tac-badge tac-badge-info',
  CYBER: 'tac-badge tac-badge-offline',
};

const NavBar: React.FC<NavBarProps> = ({ subtitle, role }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { connected, scenarioState, phase } = useSocket();
  const clock = scenarioState?.world?.scenarioClock || 0;
  const speed = scenarioState?.world?.speed || 1;
  const running = scenarioState?.world?.running || false;

  return (
    <nav className="tactical-navbar">
      {/* LEFT: Branding & Exercise Identity */}
      <div className="navbar-brand-block" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
        <div className="brand-icon">
          <Shield size={16} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span className="brand-title">SENTINEL-X</span>
          {subtitle ? (
            <span className="brand-subtitle">{subtitle}</span>
          ) : (
            <span className="brand-subtitle">EXERCISE CONTROL & TACTICAL TRAINER</span>
          )}
        </div>
      </div>

      {/* CENTER: Exercise Telemetry & Clock */}
      <div className="navbar-center-telemetry">
        <div className="telemetry-item">
          <span className="telemetry-label">EXERCISE:</span>
          <span className="telemetry-val" style={{ color: 'var(--text-heading)' }}>OP GREY SIGNAL</span>
        </div>

        <div className="telemetry-item">
          <Clock size={12} color="var(--text-muted)" />
          <span className="telemetry-label">T+</span>
          <span className="telemetry-val" style={{ color: running ? 'var(--amber)' : 'var(--text-secondary)' }}>
            {formatClock(clock)}
          </span>
          {speed > 1 && (
            <span className="tac-badge tac-badge-amber" style={{ padding: '0.1rem 0.3rem', fontSize: '0.6rem' }}>
              {speed}X
            </span>
          )}
        </div>

        <div className="telemetry-item">
          <span className="telemetry-label">STATUS:</span>
          <span className={`tac-badge ${running ? 'tac-badge-online' : 'tac-badge-delayed'}`}>
            {running ? (phase.replace('PHASE_', 'P').replace('_', ' ') || 'EXERCISE LIVE') : 'EXERCISE IDLE'}
          </span>
        </div>
      </div>

      {/* RIGHT: Role Badge, Quick Nav & Link State */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div className="navbar-links">
          <button
            className={`nav-link-btn ${location.pathname === '/instructor' ? 'active' : ''}`}
            onClick={() => navigate('/instructor')}
          >
            Instructor
          </button>
          <button
            className={`nav-link-btn ${location.pathname === '/commander' ? 'active' : ''}`}
            onClick={() => navigate('/commander')}
          >
            Commander
          </button>
          <button
            className={`nav-link-btn ${location.pathname === '/aar' ? 'active' : ''}`}
            onClick={() => navigate('/aar')}
          >
            AAR
          </button>
        </div>

        {role && (
          <span className={roleBadgeClass[role] || 'tac-badge'}>
            {role}
          </span>
        )}

        <div className="telemetry-item" style={{ paddingLeft: '0.5rem', borderLeft: '1px solid var(--border-primary)' }}>
          <span className={`tac-badge ${connected ? 'tac-badge-live' : 'tac-badge-offline'}`}>
            {connected ? 'LINK SYNC' : 'OFFLINE'}
          </span>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
