import React, { useEffect, useState } from 'react';
import {
  Play, Pause, RotateCcw, Zap, Radio, WifiOff, AlertTriangle,
  Activity, Users, Clock, Shield, SkipForward, CheckCircle, Database, MessageSquare, Crosshair
} from 'lucide-react';
import NavBar from '../components/NavBar';
import EventFeed from '../components/EventFeed';
import CommStatusPanel from '../components/CommStatusPanel';
import TacticalMap from '../components/TacticalMap';
import { useSocket } from '../context/SocketContext';
import type { InstructorAction, Decision } from '@shared/types';

const PHASE_LABELS: Record<string, { label: string; desc: string }> = {
  IDLE: { label: 'EXERCISE IDLE', desc: 'Awaiting controller start' },
  PHASE_1_NORMAL: { label: 'PHASE 1: BASELINE', desc: 'All telemetry channels operational' },
  PHASE_2_AIR_DELAY: { label: 'PHASE 2: AIR DELAY', desc: 'UAV feed degraded (+8.0s latency)' },
  PHASE_3_CYBER_DROP: { label: 'PHASE 3: CYBER DROP', desc: 'EW spectrum link jammed / unavailable' },
  PHASE_4_CONFLICTING: { label: 'PHASE 4: CONFLICT', desc: 'Contradictory intelligence injected' },
  PHASE_5_DECISION: { label: 'PHASE 5: DECISION', desc: 'Commander tactical action recorded' },
  PHASE_6_RESTORED: { label: 'PHASE 6: RESTORED', desc: 'All communication channels operational' },
  PHASE_7_AAR: { label: 'PHASE 7: AAR READY', desc: 'After action analysis generated' },
};

function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

const participantCallsigns: Record<string, { callsign: string; roleName: string }> = {
  COMMANDER: { callsign: 'COMMAND-01', roleName: 'COMMAND POST' },
  LAND: { callsign: 'LAND-02', roleName: 'RECON PATROL' },
  AIR: { callsign: 'AIR-01', roleName: 'UAV OPERATOR' },
  CYBER: { callsign: 'CYBER-01', roleName: 'SPECTRUM / EW' },
};

const Instructor: React.FC = () => {
  const {
    socket,
    connected,
    scenarioState,
    events,
    decisions,
    radioMessages,
    commLinks,
    phase,
    joinAs,
  } = useSocket();
  const [demoActive, setDemoActive] = useState(false);

  useEffect(() => {
    joinAs('INSTRUCTOR');
  }, []);

  const send = (action: InstructorAction) => {
    socket?.emit('instructor_action', action);
  };

  const handleStart = () => send({ type: 'START' });
  const handleStartBenchmark = () => send({ type: 'START_BENCHMARK' });
  const handlePause = () => send({ type: 'PAUSE' });
  const handleResume = () => send({ type: 'RESUME' });
  const handleReset = () => { send({ type: 'RESET' }); setDemoActive(false); };
  const handleSetSpeed = (speed: number) => send({ type: 'SET_SPEED', payload: { speed } });
  const handleInjectAirDelay = () => send({ type: 'INJECT_AIR_DELAY' });
  const handleDropCyber = () => send({ type: 'DROP_CYBER' });
  const handleConflict = () => send({ type: 'INJECT_CONFLICTING' });
  const handleRestore = () => send({ type: 'RESTORE_COMMS' });
  const handleNextPhase = () => send({ type: 'NEXT_PHASE' });
  const handleRouteInterruption = () => send({ type: 'INJECT_ROUTE_INTERRUPTION' });
  const handlePatrolContactLost = () => send({ type: 'INJECT_PATROL_CONTACT_LOST' });
  const handleUAVSensorFailure = () => send({ type: 'INJECT_UAV_SENSOR_FAILURE' });
  const handleInjectNewContact = () => send({ type: 'INJECT_NEW_CONTACT' });
  const handleInjectSpectrumAnomaly = () => send({ type: 'INJECT_SPECTRUM_ANOMALY' });
  const handleInjectContactLost = () => send({ type: 'INJECT_CONTACT_LOST' });
  const handleInjectContactReacquired = () => send({ type: 'INJECT_CONTACT_REACQUIRED' });

  const handleDemo = () => {
    setDemoActive(true);
    send({ type: 'START', payload: { demo: true } });
  };

  const world = scenarioState?.world;
  const running = world?.running || false;
  const paused = world?.paused || false;
  const clock = world?.scenarioClock || 0;
  const phaseInfo = PHASE_LABELS[phase] || PHASE_LABELS['IDLE'];
  const speed = world?.speed || 1;
  const allIntel = world?.allIntel || [];
  const convoy = world?.convoy;
  const falconUav = world?.falconUav;

  return (
    <div className="main-layout">
      <NavBar subtitle="EXERCISE CONTROL & INJECTION" role="INSTRUCTOR" />

      <div className="content-body">
        {/* TOP STATUS BAR */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.6rem 0.85rem',
          background: 'var(--bg-panel)',
          border: '1px solid var(--border-primary)',
          borderRadius: 'var(--radius-xs)',
          marginBottom: '0.5rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}>
          <div>
            <div className="label-cap" style={{ color: 'var(--amber)' }}>EXERCISE CONTROLLER CONSOLE (EXCON)</div>
            <div className="mono" style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              OPERATION GREY SIGNAL — REAL-TIME DETERMINISTIC SIMULATION
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <div>
              <div className="label-cap">CLOCK</div>
              <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: running ? 'var(--amber)' : 'var(--text-muted)' }}>
                T+{formatClock(clock)}
              </div>
            </div>

            <div>
              <div className="label-cap">CURRENT PHASE</div>
              <div className="tac-badge tac-badge-amber" style={{ fontSize: '0.75rem', fontWeight: 800 }}>
                {phaseInfo.label}
              </div>
            </div>

            <div>
              <div className="label-cap">SIMULATION MODE</div>
              <div className="tac-badge tac-badge-online" style={{ fontSize: '0.75rem' }}>
                {scenarioState?.world?.mode || 'INSTRUCTOR_CONTROLLED'}
              </div>
            </div>

            <div>
              <div className="label-cap">LOGGED DECISIONS</div>
              <div className="tac-badge tac-badge-online" style={{ fontSize: '0.75rem' }}>
                {decisions.length} RECORDED
              </div>
            </div>
          </div>
        </div>

        {/* LIVE SIMULATION TELEMETRY STRIP */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.35rem 0.75rem',
          background: '#151b16',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-xs)',
          marginBottom: '0.75rem',
          fontSize: '0.72rem',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <div>
              <span className="label-cap">CONVOY STATUS: </span>
              <span className="mono" style={{ fontWeight: 800, color: convoy?.status === 'HALTED' ? 'var(--amber)' : '#6E925B' }}>
                {convoy?.status || 'IDLE'} ({convoy?.progressPercent || 0}% | {convoy?.speedKph || 0} KM/H)
              </span>
            </div>
            <div>
              <span className="label-cap">ROUTE: </span>
              <span className="mono" style={{ fontWeight: 700, color: convoy?.route === 'ALTERNATE_SECTOR_F' ? '#5eb1d6' : 'var(--text-heading)' }}>
                {convoy?.route === 'ALTERNATE_SECTOR_F' ? 'SECTOR F BYPASS' : 'PRIMARY MSR'}
              </span>
            </div>
            <div>
              <span className="label-cap">MISSION ETA: </span>
              <span className="mono" style={{ fontWeight: 800, color: 'var(--amber)' }}>
                {formatClock(convoy?.etaMs || 0)}
              </span>
            </div>
            <div>
              <span className="label-cap">FALCON UAV: </span>
              <span className="mono" style={{ color: 'var(--info-blue)' }}>
                {falconUav?.mission ? falconUav.mission.replace(/_/g, ' ') : 'ROUTINE PATROL'}
              </span>
            </div>
          </div>

          <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>
            ACTIVE INCIDENTS: {world?.activeIncidents?.length || 0}
          </div>
        </div>

        {/* 3-COLUMN HIGH DENSITY GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 340px', gap: '0.75rem', alignItems: 'start' }}>
          
          {/* LEFT: Master Control & Degradation Matrix */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            
            {/* MASTER EXERCISE CONTROLS */}
            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Activity size={13} color="var(--amber)" />
                  EXERCISE TIMELINE CONTROLS
                </span>
                <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>SEC-01</span>
              </div>
              <div className="tac-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                  {!running ? (
                    <button id="btn-start-exercise" className="tac-btn tac-btn-amber" onClick={handleStart}>
                      <Play size={12} /> START EXERCISE
                    </button>
                  ) : paused ? (
                    <button id="btn-resume-exercise" className="tac-btn tac-btn-amber" onClick={handleResume}>
                      <Play size={12} /> RESUME
                    </button>
                  ) : (
                    <button id="btn-pause-exercise" className="tac-btn tac-btn-outline" onClick={handlePause}>
                      <Pause size={12} /> PAUSE
                    </button>
                  )}

                  <button id="btn-reset-exercise" className="tac-btn tac-btn-danger" onClick={handleReset}>
                    <RotateCcw size={12} /> RESET EXERCISE
                  </button>
                </div>

                {/* BENCHMARK / AUTO-RUN BUTTON */}
                <button
                  id="btn-start-benchmark"
                  className="tac-btn tac-btn-primary"
                  onClick={handleStartBenchmark}
                  style={{ background: '#1c3427', borderColor: '#4e8c61' }}
                >
                  <Zap size={12} /> [ START BENCHMARK RUN ]
                </button>

                <button
                  id="btn-auto-demo"
                  className="tac-btn tac-btn-outline"
                  onClick={handleDemo}
                  style={{ borderStyle: 'dashed', color: 'var(--amber)' }}
                >
                  <Zap size={12} /> RUN SCRIPTED DEMO (5X SPEED)
                </button>

                {/* Speed Controls */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.35rem', borderTop: '1px solid var(--border-muted)' }}>
                  <span className="label-cap">CLOCK SPEED:</span>
                  <div style={{ display: 'flex', gap: '0.3rem' }}>
                    {[1, 2, 5].map((s) => (
                      <button
                        key={s}
                        className={`tac-btn tac-btn-sm ${speed === s ? 'tac-btn-primary' : 'tac-btn-outline'}`}
                        onClick={() => handleSetSpeed(s)}
                        style={{ padding: '0.2rem 0.5rem' }}
                      >
                        {s}X
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* LIVE SCENARIO INJECTION CONTROLS */}
            <div className="tac-panel">
              <div className="tac-panel-header" style={{ borderBottomColor: 'var(--border-strong)' }}>
                <span className="tac-panel-title">
                  <Radio size={13} color="var(--amber)" />
                  LIVE SCENARIO INTERVENTIONS
                </span>
                <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--amber)' }}>REAL-TIME MUTATION</span>
              </div>
              <div className="tac-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <button
                  id="inject-air-delay"
                  className="tac-btn tac-btn-outline"
                  onClick={handleInjectAirDelay}
                  style={{ justifyContent: 'flex-start', textAlign: 'left', borderColor: 'var(--warning)' }}
                >
                  <Clock size={13} color="var(--warning)" />
                  <div>
                    <div className="mono" style={{ fontWeight: 700, color: 'var(--warning)', fontSize: '0.72rem' }}>INJECT AIR ISR DELAY (+8.0S)</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Degrade Falcon UAV video downlink</div>
                  </div>
                </button>

                <button
                  id="drop-cyber"
                  className="tac-btn tac-btn-outline"
                  onClick={handleDropCyber}
                  style={{ justifyContent: 'flex-start', textAlign: 'left', borderColor: 'var(--critical)' }}
                >
                  <WifiOff size={13} color="var(--critical)" />
                  <div>
                    <div className="mono" style={{ fontWeight: 700, color: 'var(--critical)', fontSize: '0.72rem' }}>DROP CYBER/EW DATA (JAMMING)</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Simulate tactical RF spectrum jamming</div>
                  </div>
                </button>

                <button
                  id="inject-conflict"
                  className="tac-btn tac-btn-outline"
                  onClick={handleConflict}
                  style={{ justifyContent: 'flex-start', textAlign: 'left', borderColor: '#e06d66' }}
                >
                  <AlertTriangle size={13} color="#e06d66" />
                  <div>
                    <div className="mono" style={{ fontWeight: 700, color: '#e06d66', fontSize: '0.72rem' }}>INJECT CONFLICTING INTEL</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Contradictory Sector B reports</div>
                  </div>
                </button>

                <button
                  id="inject-route-interruption"
                  className="tac-btn tac-btn-outline"
                  onClick={handleRouteInterruption}
                  style={{ justifyContent: 'flex-start', textAlign: 'left', borderColor: 'var(--amber)' }}
                >
                  <AlertTriangle size={13} color="var(--amber)" />
                  <div>
                    <div className="mono" style={{ fontWeight: 700, color: 'var(--amber)', fontSize: '0.72rem' }}>ROUTE INTERRUPTION (CP DELTA)</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Block Primary MSR and halt convoy</div>
                  </div>
                </button>

                <button
                  id="inject-patrol-contact-lost"
                  className="tac-btn tac-btn-outline"
                  onClick={handlePatrolContactLost}
                  style={{ justifyContent: 'flex-start', textAlign: 'left', borderColor: '#8c7752' }}
                >
                  <Radio size={13} color="#8c7752" />
                  <div>
                    <div className="mono" style={{ fontWeight: 700, color: '#8c7752', fontSize: '0.72rem' }}>PATROL CONTACT LOST</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Bravo patrol telemetry severed</div>
                  </div>
                </button>

                <button
                  id="inject-uav-sensor-issue"
                  className="tac-btn tac-btn-outline"
                  onClick={handleUAVSensorFailure}
                  style={{ justifyContent: 'flex-start', textAlign: 'left', borderColor: '#527c8c' }}
                >
                  <Clock size={13} color="#527c8c" />
                  <div>
                    <div className="mono" style={{ fontWeight: 700, color: '#527c8c', fontSize: '0.72rem' }}>UAV SENSOR ISSUE</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Gimbal glitch: extra +12s latency</div>
                  </div>
                </button>

                <button
                  id="inject-new-contact"
                  className="tac-btn tac-btn-outline"
                  onClick={handleInjectNewContact}
                  style={{ justifyContent: 'flex-start', textAlign: 'left', borderColor: 'var(--critical)' }}
                >
                  <Zap size={13} color="var(--critical)" />
                  <div>
                    <div className="mono" style={{ fontWeight: 700, color: '#f28b85', fontSize: '0.72rem' }}>INJECT SURFACE CONTACT</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Spawn UNKNOWN-02 in Sector D transit</div>
                  </div>
                </button>

                <button
                  id="inject-spectrum-anomaly"
                  className="tac-btn tac-btn-outline"
                  onClick={handleInjectSpectrumAnomaly}
                  style={{ justifyContent: 'flex-start', textAlign: 'left', borderColor: '#9e7389' }}
                >
                  <Radio size={13} color="#9e7389" />
                  <div>
                    <div className="mono" style={{ fontWeight: 700, color: '#d6a5be', fontSize: '0.72rem' }}>INJECT RF ANOMALY</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Active tactical jammer burst</div>
                  </div>
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.35rem' }}>
                  <button
                    id="inject-contact-lost"
                    className="tac-btn tac-btn-outline"
                    onClick={handleInjectContactLost}
                    style={{ fontSize: '0.65rem', padding: '0.3rem', borderColor: 'var(--amber)' }}
                  >
                    FORCE CONTACT LOST
                  </button>
                  <button
                    id="inject-contact-reacquired"
                    className="tac-btn tac-btn-outline"
                    onClick={handleInjectContactReacquired}
                    style={{ fontSize: '0.65rem', padding: '0.3rem', borderColor: 'var(--op-green)' }}
                  >
                    REACQUIRE CONTACT
                  </button>
                </div>

                <button
                  id="restore-comms"
                  className="tac-btn tac-btn-primary"
                  onClick={handleRestore}
                  style={{ marginTop: '0.25rem' }}
                >
                  <Radio size={14} /> RESTORE ALL COMMUNICATIONS
                </button>
              </div>
            </div>

            {/* CHANNEL STATUS MONITOR */}
            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">COMMUNICATION LINK TELEMETRY</span>
              </div>
              <div className="tac-panel-body">
                <CommStatusPanel commLinks={commLinks} />
              </div>
            </div>
          </div>

          {/* CENTER: Event Log, Decision Monitor & Command Radio Traffic */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            
            {/* GROUND TRUTH TACTICAL MAP */}
            <div className="tac-panel" style={{ minHeight: '340px' }}>
              <div className="tac-panel-header" style={{ background: '#1c1b18' }}>
                <span className="tac-panel-title">
                  <Crosshair size={13} color="var(--amber)" />
                  EXERCISE CONTROLLER GROUND TRUTH COP
                </span>
                <span className="tac-badge tac-badge-offline">UNFILTERED TRUTH</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ height: '320px' }}>
                <TacticalMap
                  units={world?.units || []}
                  convoy={world?.convoy}
                  falconUav={world?.falconUav}
                  contacts={world?.contacts || []}
                  sensors={world?.sensors || []}
                  objectives={world?.objectives || []}
                  activeIncidents={world?.activeIncidents || []}
                  userRole="INSTRUCTOR"
                />
              </div>
            </div>

            {/* RECORDED DECISIONS AUDIT */}
            <div className="tac-panel">
              <div className="tac-panel-header" style={{ background: '#1c241c' }}>
                <span className="tac-panel-title">
                  <CheckCircle size={13} color="var(--op-green)" />
                  COMMANDER DECISION MONITOR
                </span>
                <span className="tac-badge tac-badge-online">{decisions.length} LOGGED</span>
              </div>
              <div className="tac-panel-body" style={{ maxHeight: '160px', overflowY: 'auto' }}>
                {decisions.length === 0 ? (
                  <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.72rem', textAlign: 'center', padding: '1rem 0' }}>
                    AWAITING TRAINEE TACTICAL DECISION
                  </div>
                ) : (
                  decisions.map((d) => (
                    <div
                      key={d.id}
                      style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-primary)',
                        borderRadius: 'var(--radius-xs)',
                        padding: '0.6rem 0.75rem',
                        marginBottom: '0.4rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span className="mono" style={{ fontWeight: 800, color: 'var(--amber)', fontSize: '0.8rem' }}>
                          ACTION: {d.action.replace(/_/g, ' ')}
                        </span>
                        <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          T+{formatClock(d.timestamp)}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                        {d.rationale.tags.map((t) => (
                          <span key={t} className="tac-badge tac-badge-info" style={{ fontSize: '0.62rem' }}>
                            {t.replace(/_/g, ' ')}
                          </span>
                        ))}
                      </div>

                      {d.rationale.freeText && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-primary)', fontStyle: 'italic', borderLeft: '2px solid var(--border-strong)', paddingLeft: '0.5rem' }}>
                          "{d.rationale.freeText}"
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* COMMAND NET RADIO TRAFFIC MONITOR */}
            <div className="tac-panel">
              <div className="tac-panel-header" style={{ background: '#1c221c' }}>
                <span className="tac-panel-title">
                  <Radio size={13} color="var(--amber)" />
                  COMMAND NET RADIO INTERCEPT
                </span>
                <span className="tac-badge tac-badge-online">{radioMessages.length} TRANSMISSIONS</span>
              </div>
              <div className="tac-panel-body" style={{ maxHeight: '130px', overflowY: 'auto' }}>
                {radioMessages.length === 0 ? (
                  <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0.6rem' }}>
                    AWAITING RADIO ORDERS ON COMMAND NET
                  </div>
                ) : (
                  radioMessages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.25rem 0.5rem',
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-muted)',
                        borderRadius: 'var(--radius-xs)',
                        marginBottom: '0.25rem',
                        fontSize: '0.72rem',
                      }}
                    >
                      <div>
                        <span className="mono" style={{ color: 'var(--amber)', fontWeight: 700 }}>T+{formatClock(m.timestamp)} </span>
                        <span className="mono" style={{ color: 'var(--text-heading)', fontWeight: 800 }}>{m.sender} → {m.recipient}: </span>
                        <span style={{ color: 'var(--text-primary)' }}>"{m.message}"</span>
                      </div>
                      <span className={`tac-badge ${m.status === 'ACKNOWLEDGED' ? 'tac-badge-online' : 'tac-badge-delayed'}`} style={{ fontSize: '0.58rem' }}>
                        {m.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* LIVE EVENT AUDIT LEDGER */}
            <div className="tac-panel" style={{ flex: 1 }}>
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Database size={13} color="var(--text-muted)" />
                  EXERCISE AUDIT LOG
                </span>
                <span className="tac-badge">{events.length} EVENTS</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ height: '220px', overflowY: 'auto' }}>
                <EventFeed events={events} maxItems={80} />
              </div>
            </div>
          </div>

          {/* RIGHT: Synchronized Multiplayer Participants & Ground Truth */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            
            {/* PARTICIPANT SYNCHRONIZATION ROSTER */}
            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Users size={13} color="var(--olive)" />
                  EXERCISE PARTICIPANT ROSTER
                </span>
                <span className="tac-badge tac-badge-online">MULTI-NODE</span>
              </div>
              <div className="tac-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {['COMMANDER', 'LAND', 'AIR', 'CYBER'].map((r) => {
                  const info = participantCallsigns[r];
                  return (
                    <div
                      key={r}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.4rem 0.6rem',
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-primary)',
                        borderRadius: 'var(--radius-xs)',
                      }}
                    >
                      <div>
                        <div className="mono" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-heading)' }}>
                          {info.callsign}
                        </div>
                        <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                          {info.roleName}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span className="tac-badge tac-badge-online" style={{ fontSize: '0.62rem' }}>
                          SYNCHRONIZED
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* GROUND TRUTH INTELLIGENCE DISPATCH */}
            <div className="tac-panel" style={{ flex: 1 }}>
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Database size={13} color="var(--info-blue)" />
                  CONTROLLER GROUND TRUTH
                </span>
                <span className="tac-badge tac-badge-info">{allIntel.length} TOTAL</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ maxHeight: '320px', overflowY: 'auto' }}>
                {allIntel.map((intel) => {
                  const isDelivered = intel.deliveredAt !== undefined;
                  return (
                    <div
                      key={intel.id}
                      className="intel-item"
                      style={{ margin: '0.4rem', borderLeftWidth: '3px' }}
                    >
                      <div className="intel-header">
                        <span className="intel-source">{intel.source} (SEC {intel.sector})</span>
                        <span className={`tac-badge ${isDelivered ? 'tac-badge-online' : 'tac-badge-delayed'}`} style={{ fontSize: '0.6rem' }}>
                          {isDelivered ? 'DELIVERED' : 'PENDING'}
                        </span>
                      </div>
                      <div className="intel-body" style={{ fontSize: '0.72rem' }}>
                        {intel.content}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Instructor;
