import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Radio, Terminal, Users, Play, ArrowRight, Crosshair, Lock } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import NavBar from '../components/NavBar';

const defaultCallsigns: Record<string, string> = {
  COMMANDER: 'COMMAND-01',
  LAND: 'LAND-02',
  AIR: 'AIR-01',
  CYBER: 'CYBER-01',
  INSTRUCTOR: 'EXCON-01',
};

const routeMap: Record<string, string> = {
  COMMANDER: '/commander',
  LAND: '/team/land',
  AIR: '/team/air',
  CYBER: '/team/cyber',
  INSTRUCTOR: '/instructor',
};

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { connected, scenarioState, phase, joinAs } = useSocket();
  const [selectedRole, setSelectedRole] = useState<'COMMANDER' | 'LAND' | 'AIR' | 'CYBER' | 'INSTRUCTOR'>('COMMANDER');
  const [callsign, setCallsign] = useState('COMMAND-01');
  const [sessionId, setSessionId] = useState('EX-2047');

  const handleRoleChange = (role: 'COMMANDER' | 'LAND' | 'AIR' | 'CYBER' | 'INSTRUCTOR') => {
    setSelectedRole(role);
    setCallsign(defaultCallsigns[role]);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'INSTRUCTOR') {
      joinAs('INSTRUCTOR');
    } else {
      joinAs(selectedRole);
    }
    navigate(routeMap[selectedRole] || '/commander');
  };

  return (
    <div className="main-layout">
      <NavBar subtitle="TRAINING EXERCISE PORTAL" />

      <div className="content-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 65px)', padding: '1.5rem 1rem' }}>
        
        {/* EXERCISE HEADER BRIEFING */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem', maxWidth: '680px' }}>
          <div className="tac-badge tac-badge-amber" style={{ marginBottom: '0.6rem' }}>
            <Crosshair size={12} /> SIH 2026 PS248 · DECISION-MAKING UNDER UNCERTAINTY
          </div>
          <h1 className="heading-tactical" style={{ fontSize: '1.4rem', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
            SENTINEL-X EXERCISE SYSTEM
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Multi-domain tactical training simulation for degraded, delayed, and conflicting communication environments.
          </p>
        </div>

        {/* MIL-STD MODAL TERMINAL: JOIN TRAINING EXERCISE */}
        <div className="tac-panel" style={{ width: '100%', maxWidth: '520px', border: '1px solid var(--border-strong)' }}>
          <div className="tac-panel-header" style={{ background: '#182018', borderBottom: '1px solid var(--border-strong)' }}>
            <span className="tac-panel-title">
              <Terminal size={14} color="var(--olive)" />
              JOIN TRAINING EXERCISE
            </span>
            <span className="tac-badge tac-badge-online">
              NODE READY
            </span>
          </div>

          <form onSubmit={handleJoin} className="tac-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.25rem' }}>
            {/* EXERCISE NAME */}
            <div>
              <label className="label-cap" style={{ display: 'block', marginBottom: '0.35rem' }}>
                SCENARIO DESIGNATION
              </label>
              <div style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-primary)',
                padding: '0.5rem 0.75rem',
                borderRadius: 'var(--radius-xs)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                fontWeight: 700,
                color: 'var(--text-heading)',
              }}>
                OPERATION GREY SIGNAL
              </div>
            </div>

            {/* CALLSIGN INPUT */}
            <div>
              <label className="label-cap" htmlFor="input-callsign" style={{ display: 'block', marginBottom: '0.35rem' }}>
                OPERATIONAL CALLSIGN
              </label>
              <input
                id="input-callsign"
                className="tac-input"
                type="text"
                value={callsign}
                onChange={(e) => setCallsign(e.target.value.toUpperCase())}
                placeholder="E.G. COMMAND-01"
                required
              />
            </div>

            {/* ROLE SELECTOR */}
            <div>
              <label className="label-cap" htmlFor="select-role" style={{ display: 'block', marginBottom: '0.35rem' }}>
                EXERCISE ASSIGNMENT / ROLE
              </label>
              <select
                id="select-role"
                className="tac-select"
                value={selectedRole}
                onChange={(e) => handleRoleChange(e.target.value as any)}
              >
                <option value="COMMANDER">COMMANDER (TASK FORCE COMMAND POST)</option>
                <option value="LAND">LAND PATROL (GROUND RECONNAISSANCE)</option>
                <option value="AIR">AIR ISR (FALCON UAV OPERATOR)</option>
                <option value="CYBER">CYBER/EW (SPECTRUM & JAMMING CONTROL)</option>
                <option value="INSTRUCTOR">EXCON (INSTRUCTOR / EXERCISE CONTROLLER)</option>
              </select>
            </div>

            {/* SESSION ID */}
            <div>
              <label className="label-cap" htmlFor="input-session" style={{ display: 'block', marginBottom: '0.35rem' }}>
                SESSION IDENTIFIER
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  id="input-session"
                  className="tac-input"
                  type="text"
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value.toUpperCase())}
                  placeholder="EX-2047"
                  style={{ flex: 1 }}
                />
                <span className="tac-badge tac-badge-info" style={{ display: 'flex', alignItems: 'center' }}>
                  ACTIVE
                </span>
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              id="btn-join-exercise"
              type="submit"
              className="tac-btn tac-btn-primary tac-btn-lg"
              style={{ marginTop: '0.5rem', width: '100%' }}
            >
              <Play size={14} /> JOIN EXERCISE TERMINAL <ArrowRight size={14} />
            </button>
          </form>

          {/* ACTIVE MULTIPLAYER ROSTER PREVIEW */}
          <div style={{
            background: 'var(--bg-secondary)',
            borderTop: '1px solid var(--border-primary)',
            padding: '0.75rem 1.25rem',
            fontSize: '0.72rem',
          }}>
            <div className="label-cap" style={{ marginBottom: '0.4rem', color: 'var(--text-muted)' }}>
              SYNCHRONIZED MULTIPLAYER SLOTS
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.35rem' }}>
              {[
                { callsign: 'COMMAND-01', role: 'COMMANDER', path: '/commander' },
                { callsign: 'LAND-02', role: 'LAND', path: '/team/land' },
                { callsign: 'AIR-01', role: 'AIR', path: '/team/air' },
                { callsign: 'CYBER-01', role: 'CYBER/EW', path: '/team/cyber' },
              ].map((p) => (
                <div
                  key={p.role}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.25rem 0.5rem',
                    background: 'var(--bg-panel)',
                    border: '1px solid var(--border-muted)',
                    borderRadius: 'var(--radius-xs)',
                    cursor: 'pointer',
                  }}
                  onClick={() => navigate(p.path)}
                >
                  <span className="mono" style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{p.callsign}</span>
                  <span className="mono" style={{ color: 'var(--olive)', fontSize: '0.65rem' }}>{p.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* QUICK ACCESS DIRECT BUTTONS */}
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="tac-btn tac-btn-amber tac-btn-sm" onClick={() => navigate('/instructor')}>
            <Lock size={12} /> EXCON INSTRUCTOR CONSOLE
          </button>
          <button className="tac-btn tac-btn-outline tac-btn-sm" onClick={() => navigate('/aar')}>
            <Users size={12} /> AFTER ACTION REVIEW (AAR)
          </button>
        </div>

      </div>
    </div>
  );
};

export default Landing;
