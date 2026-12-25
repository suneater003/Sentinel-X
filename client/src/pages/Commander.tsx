import React, { useEffect, useState } from 'react';
import {
  Radio, AlertTriangle, Shield, CheckCircle, Send,
  Clock, Eye, ChevronRight, AlertCircle, Zap, Target,
  Crosshair, Layers, WifiOff, MessageSquare, CornerDownRight
} from 'lucide-react';
import NavBar from '../components/NavBar';
import TacticalMap from '../components/TacticalMap';
import { useSocket } from '../context/SocketContext';
import type { DecisionAction, RationaleTag, ParticipantRole } from '@shared/types';

const DECISION_ACTIONS: { action: DecisionAction; label: string; desc: string; icon: React.ReactNode }[] = [
  { action: 'HOLD_POSITION', label: 'HOLD POSITION (SEC ALPHA)', desc: 'Maintain current staging posture. Await threat resolution and comm restoration.', icon: <Shield size={14} /> },
  { action: 'ADVANCE_ALPHA', label: 'ADVANCE CONVOY (SECTOR C→D)', desc: 'Commit convoy movement along designated MSR towards Checkpoint Delta.', icon: <ChevronRight size={14} /> },
  { action: 'REDIRECT_ALPHA', label: 'REDIRECT VIA SECTOR F', desc: 'Divert convoy through alternate southern bypass. Extends transit by +40 min.', icon: <Target size={14} /> },
  { action: 'REQUEST_AIR_RECON', label: 'TASK AIR RECON (SEC B)', desc: 'Direct Falcon UAV to conduct low-altitude sensor scan over disputed Sector B.', icon: <Eye size={14} /> },
];

const RATIONALE_TAGS: { id: RationaleTag; label: string }[] = [
  { id: 'STALE_INFORMATION', label: 'STALE INFORMATION' },
  { id: 'CONFLICTING_REPORTS', label: 'CONFLICTING REPORTS' },
  { id: 'COMMUNICATION_LOSS', label: 'COMMUNICATION LOSS' },
  { id: 'TIME_PRESSURE', label: 'TIME PRESSURE' },
  { id: 'THREAT_ASSESSMENT', label: 'THREAT ASSESSMENT' },
  { id: 'TEAM_RECOMMENDATION', label: 'TEAM RECOMMENDATION' },
];

const QUICK_COMMANDS = [
  'Hold current position.',
  'Maintain radio silence and monitor Sector B.',
  'Confirm Sector B clear status.',
  'Re-scan Sector B for hostile ambush activity.',
  'Divert convoy to alternate bypass route.',
  'Report telemetry status immediately.',
];

function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

const Commander: React.FC = () => {
  const {
    socket,
    scenarioState,
    intel,
    decisions,
    radioMessages,
    commLinks,
    phase,
    joinAs,
    sendRadioMessage,
  } = useSocket();

  // Radio command state
  const [radioRecipient, setRadioRecipient] = useState<ParticipantRole>('LAND');
  const [radioText, setRadioText] = useState('');

  // Decision state
  const [selectedAction, setSelectedAction] = useState<DecisionAction | null>(null);
  const [selectedTags, setSelectedTags] = useState<RationaleTag[]>([]);
  const [freeText, setFreeText] = useState('');
  const [showDecisionPanel, setShowDecisionPanel] = useState(false);
  const [decisionSubmitted, setDecisionSubmitted] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    joinAs('COMMANDER');
  }, []);

  const world = scenarioState?.world;
  const commanderState = scenarioState?.participants?.['COMMANDER'];
  const visibleIntel = commanderState?.visibleIntel || intel.filter(r => r.visibleTo?.includes('COMMANDER'));
  const units = world?.units || [];
  const clock = world?.scenarioClock || 0;

  const conflictingIntel = visibleIntel.filter(r => r.isConflicting);
  const hasConflict = conflictingIntel.length >= 2;

  // Independent channels status
  const airLink = commLinks['COMMANDER-AIR'] || commLinks['AIR-COMMANDER'];
  const cyberLink = commLinks['COMMANDER-CYBER'] || commLinks['CYBER-COMMANDER'];

  const isAirDelayed = airLink?.status === 'DELAYED';
  const isCyberDropped = cyberLink?.status === 'DROPPED';

  const toggleTag = (tag: RationaleTag) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleTransmitRadio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!radioText.trim()) return;
    sendRadioMessage(radioRecipient, radioText.trim());
    setRadioText('');
  };

  const handleSelectQuickCommand = (cmd: string) => {
    setRadioText(cmd);
  };

  const handleSubmitDecision = () => {
    setValidationError('');
    if (!selectedAction || !socket) return;
    
    if (selectedTags.length === 0) {
      setValidationError('Select at least one rationale tag factor.');
      return;
    }

    if (!freeText.trim() || freeText.trim().length < 15) {
      setValidationError('Please provide a substantive tactical justification note (minimum 15 characters).');
      return;
    }

    const availableIntel = visibleIntel.map(r => r.id);
    const allIntel = world?.allIntel || [];
    const unavailableIntel = allIntel
      .filter(r => !visibleIntel.find(v => v.id === r.id))
      .map(r => r.id);

    socket.emit('submit_decision', {
      participantRole: 'COMMANDER',
      timestamp: clock,
      action: selectedAction,
      rationale: { tags: selectedTags, freeText: freeText.trim() },
      availableIntel,
      unavailableIntel,
      commConditions: Object.fromEntries(
        Object.entries(commLinks).map(([k, v]) => [k, v.status])
      ),
      unitPositions: units,
    });

    setDecisionSubmitted(true);
    setShowDecisionPanel(false);
  };

  return (
    <div className="main-layout">
      <NavBar subtitle="COMMAND POST — COMMON OPERATING PICTURE" role="COMMANDER" />

      <div className="content-body" style={{ maxWidth: '1650px' }}>
        
        {/* 1. EXERCISE & SIMULATION HEADER */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.5rem 0.85rem',
          background: 'var(--bg-panel)',
          border: '1px solid var(--border-primary)',
          borderRadius: 'var(--radius-xs)',
          marginBottom: '0.6rem',
          flexWrap: 'wrap',
          gap: '0.6rem',
        }}>
          <div>
            <div className="label-cap" style={{ color: 'var(--olive)' }}>MISSION OBJECTIVE: CONVOY ESCORT & ROUTE CLEARANCE</div>
            <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              OPERATION GREY SIGNAL — SECURE TRANSIT SECTORS C → D → E
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Clock size={12} color="var(--amber)" />
              <span className="label-cap">CLOCK:</span>
              <span className="mono" style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--amber)' }}>
                T+{formatClock(clock)}
              </span>
            </div>

            <span className="tac-badge tac-badge-online">
              {phase.replace('PHASE_', 'P').replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* 1.5 LIVE SIMULATION STATUS STRIP */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.35rem 0.75rem',
          background: '#151b16',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-xs)',
          marginBottom: '0.6rem',
          fontSize: '0.72rem',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="label-cap">CONVOY POSTURE:</span>
              <span className={`mono tac-badge ${world?.convoy?.status === 'HALTED' ? 'tac-badge-amber' : world?.convoy?.status === 'ARRIVED' ? 'tac-badge-online' : 'tac-badge-online'}`} style={{ fontSize: '0.65rem' }}>
                {world?.convoy?.status || 'IDLE'} ({world?.convoy?.speedKph || 0} KM/H)
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="label-cap">ROUTE:</span>
              <span className="mono" style={{ fontWeight: 700, color: world?.convoy?.route === 'ALTERNATE_SECTOR_F' ? '#5eb1d6' : 'var(--text-heading)' }}>
                {world?.convoy?.route === 'ALTERNATE_SECTOR_F' ? 'SEC F BYPASS (+40M)' : 'PRIMARY MSR'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="label-cap">ETA:</span>
              <span className="mono" style={{ fontWeight: 800, color: 'var(--amber)' }}>
                {formatClock(world?.convoy?.etaMs || 0)}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="label-cap">FALCON UAV:</span>
              <span className="mono" style={{ color: 'var(--info-blue)' }}>
                {world?.falconUav?.mission ? world.falconUav.mission.replace(/_/g, ' ') : 'ROUTINE PATROL'}
              </span>
            </div>
          </div>

          <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>
            AUTHORITATIVE SIMULATION ENGINE ACTIVE
          </div>
        </div>

        {/* 2. TOP ALERTS & DECISION REQUIRED PROMPT */}
        {(hasConflict || isAirDelayed || isCyberDropped || world?.decisionRequired) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '0.6rem' }}>
            
            {/* DECISION REQUIRED CALLOUT BANNER */}
            {world?.decisionRequired && !decisionSubmitted && (
              <div style={{
                background: 'rgba(209, 162, 74, 0.15)',
                border: '2px solid var(--amber)',
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-xs)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <AlertCircle size={20} color="var(--amber)" />
                  <div>
                    <div className="mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--amber)' }}>
                      TACTICAL ACTION REQUIRED: CONFLICTING INTELLIGENCE ON SECTOR B TRANSIT
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-primary)' }}>
                      Evaluate contradictory reports and commit a command decision (Hold, Advance, Redirect, or Task UAV).
                    </div>
                  </div>
                </div>

                <button
                  className="tac-btn tac-btn-amber"
                  onClick={() => setShowDecisionPanel(true)}
                >
                  <Shield size={12} /> ENTER DECISION
                </button>
              </div>
            )}

            {/* Contradiction Alert */}
            {hasConflict && (
              <div className="tac-alert-conflict" style={{ marginBottom: 0, padding: '0.6rem 0.85rem' }}>
                <AlertTriangle size={18} color="var(--critical)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ flex: 1 }}>
                  <div className="mono" style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--critical)', marginBottom: '0.2rem' }}>
                    INFORMATION CONFLICT DETECTED — SECTOR B
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <div style={{ background: '#1c1312', padding: '0.35rem 0.5rem', border: '1px solid #4a211e', borderRadius: 'var(--radius-xs)' }}>
                      <span className="mono" style={{ fontSize: '0.68rem', fontWeight: 700, color: '#f28b85' }}>FALCON UAV (AIR ISR): </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-primary)' }}>Hostile ambush activity reported.</span>
                    </div>
                    <div style={{ background: '#1c1312', padding: '0.35rem 0.5rem', border: '1px solid #4a211e', borderRadius: 'var(--radius-xs)' }}>
                      <span className="mono" style={{ fontSize: '0.68rem', fontWeight: 700, color: '#f28b85' }}>BRAVO TEAM (LAND): </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-primary)' }}>Sector B clear; sweep completed.</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Degraded Link Badges Bar */}
            {(isAirDelayed || isCyberDropped) && (
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                {isAirDelayed && (
                  <div className="tac-badge tac-badge-delayed" style={{ padding: '0.3rem 0.6rem', fontSize: '0.72rem' }}>
                    <Clock size={12} /> AIR ISR: DELAYED — +8.0 SEC LATENCY
                  </div>
                )}
                {isCyberDropped && (
                  <div className="tac-badge tac-badge-offline" style={{ padding: '0.3rem 0.6rem', fontSize: '0.72rem' }}>
                    <WifiOff size={12} /> CYBER/EW DATA: LINK UNAVAILABLE (SPECTRUM JAMMED)
                  </div>
                )}
                <div className="tac-badge tac-badge-online" style={{ padding: '0.3rem 0.6rem', fontSize: '0.72rem' }}>
                  <Radio size={12} /> COMMAND VOICE: AVAILABLE (TACTICAL RADIO)
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3 & 4. MAIN OPERATING GRID (TACTICAL MAP + INTEL & INDEPENDENT CHANNELS) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 390px', gap: '0.6rem', alignItems: 'start', marginBottom: '0.6rem' }}>
          
          {/* CENTERPIECE: TACTICAL MAP */}
          <div className="tac-panel" style={{ minHeight: '410px' }}>
            <div className="tac-panel-header">
              <span className="tac-panel-title">
                <Crosshair size={13} color="var(--olive)" />
                TACTICAL COMMON OPERATING PICTURE
              </span>
              <span className="tac-badge tac-badge-online">MSR LIVE</span>
            </div>
            <div className="tac-panel-body no-padding" style={{ height: '390px' }}>
              <TacticalMap
                units={units}
                convoy={world?.convoy}
                falconUav={world?.falconUav}
                contacts={commanderState?.perceivedContacts || []}
                sensors={world?.sensors}
                objectives={world?.objectives}
                activeIncidents={world?.activeIncidents}
                hasConflict={hasConflict}
                isAirDelayed={isAirDelayed}
                isCyberDropped={isCyberDropped}
                userRole="COMMANDER"
              />
            </div>
          </div>

          {/* RIGHT: CHANNELS & INTELLIGENCE */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            
            {/* INDEPENDENT COMMUNICATION CHANNELS */}
            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Radio size={13} color="var(--info-blue)" />
                  INDEPENDENT COMMUNICATION CHANNELS
                </span>
              </div>
              <div className="tac-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', padding: '0.6rem' }}>
                
                {/* 1. COMMAND_VOICE */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-xs)' }}>
                  <div>
                    <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-heading)' }}>COMMAND VOICE (TACTICAL RADIO)</div>
                    <div className="mono" style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>VHF PUSH-TO-TALK COMMAND NET</div>
                  </div>
                  <span className="tac-badge tac-badge-online">AVAILABLE</span>
                </div>

                {/* 2. LAND_DATA */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-xs)' }}>
                  <div>
                    <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-heading)' }}>LAND DATA LINK (BRAVO)</div>
                    <div className="mono" style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>GROUND TELEMETRY STREAM</div>
                  </div>
                  <span className="tac-badge tac-badge-online">AVAILABLE</span>
                </div>

                {/* 3. AIR_ISR */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', background: 'var(--bg-secondary)', border: `1px solid ${isAirDelayed ? 'var(--warning)' : 'var(--border-primary)'}`, borderRadius: 'var(--radius-xs)' }}>
                  <div>
                    <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-heading)' }}>AIR ISR FEED (FALCON UAV)</div>
                    <div className="mono" style={{ fontSize: '0.62rem', color: isAirDelayed ? 'var(--warning)' : 'var(--text-muted)' }}>
                      {isAirDelayed ? 'DOWNLINK DELAY: +8.0 SEC' : 'DIRECT SATCOM DOWNLINK'}
                    </div>
                  </div>
                  <span className={`tac-badge ${isAirDelayed ? 'tac-badge-delayed' : 'tac-badge-online'}`}>
                    {isAirDelayed ? 'DEGRADED (+8s)' : 'AVAILABLE'}
                  </span>
                </div>

                {/* 4. CYBER_EW_DATA */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', background: 'var(--bg-secondary)', border: `1px solid ${isCyberDropped ? 'var(--critical)' : 'var(--border-primary)'}`, borderRadius: 'var(--radius-xs)' }}>
                  <div>
                    <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-heading)' }}>CYBER / EW DATA LINK</div>
                    <div className="mono" style={{ fontSize: '0.62rem', color: isCyberDropped ? 'var(--critical)' : 'var(--text-muted)' }}>
                      {isCyberDropped ? 'SPECTRUM RF JAMMED' : 'RF SENSOR TELEMETRY'}
                    </div>
                  </div>
                  <span className={`tac-badge ${isCyberDropped ? 'tac-badge-offline' : 'tac-badge-online'}`}>
                    {isCyberDropped ? 'UNAVAILABLE' : 'AVAILABLE'}
                  </span>
                </div>

              </div>
            </div>

            {/* INTELLIGENCE FEED */}
            <div className="tac-panel" style={{ flex: 1 }}>
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Layers size={13} color="var(--olive)" />
                  DISPATCHED INTELLIGENCE REPORTS
                </span>
                <span className="tac-badge tac-badge-info">{visibleIntel.length}</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {visibleIntel.length === 0 ? (
                  <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.72rem', textAlign: 'center', padding: '1.25rem' }}>
                    AWAITING INTEL DISPATCH
                  </div>
                ) : (
                  [...visibleIntel].reverse().map((report) => (
                    <div
                      key={report.id}
                      className={`intel-item ${report.isConflicting ? 'conflict' : report.classification === 'FLASH' ? 'flash' : ''}`}
                      style={{ margin: '0.35rem' }}
                    >
                      <div className="intel-header">
                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                          <span className="intel-source">{report.source}</span>
                          <span className="intel-meta">SEC {report.sector}</span>
                        </div>
                        <span className={`tac-badge ${report.isConflicting ? 'tac-badge-offline' : 'tac-badge-info'}`} style={{ fontSize: '0.58rem' }}>
                          {report.isConflicting ? 'CONFLICT' : report.classification}
                        </span>
                      </div>
                      <div className="intel-body" style={{ fontSize: '0.72rem' }}>
                        {report.content}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

        {/* 5. BOTTOM: COMMAND NET (TACTICAL RADIO TRANSMISSION) */}
        <div className="tac-panel" style={{ marginBottom: '0.6rem', border: '1px solid var(--border-strong)' }}>
          <div className="tac-panel-header" style={{ background: '#1c241c' }}>
            <span className="tac-panel-title">
              <Radio size={13} color="var(--amber)" />
              COMMAND NET — TACTICAL RADIO TRANSMITTER (CHANNEL 01)
            </span>
            <span className="tac-badge tac-badge-online">VOICE NET OPERATIONAL</span>
          </div>

          <div className="tac-panel-body" style={{ padding: '0.75rem' }}>
            <form onSubmit={handleTransmitRadio} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                <div style={{ minWidth: '160px' }}>
                  <label className="label-cap" style={{ display: 'block', marginBottom: '0.2rem' }}>TRANSMIT TO:</label>
                  <select
                    id="radio-recipient-select"
                    className="tac-select"
                    value={radioRecipient}
                    onChange={(e) => setRadioRecipient(e.target.value as ParticipantRole)}
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.5rem' }}
                  >
                    <option value="LAND">BRAVO / LAND PATROL</option>
                    <option value="AIR">FALCON / AIR ISR</option>
                    <option value="CYBER">GHOST / CYBER EW</option>
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label className="label-cap" style={{ display: 'block', marginBottom: '0.2rem' }}>RADIO MESSAGE / TACTICAL ORDER:</label>
                  <input
                    id="radio-message-input"
                    className="tac-input"
                    type="text"
                    value={radioText}
                    onChange={(e) => setRadioText(e.target.value)}
                    placeholder="Enter order (e.g. Hold current position, scan Sector B)..."
                    style={{ fontSize: '0.78rem' }}
                  />
                </div>

                <div style={{ alignSelf: 'flex-end' }}>
                  <button id="btn-transmit-radio" type="submit" className="tac-btn tac-btn-primary" disabled={!radioText.trim()}>
                    <Send size={12} /> TRANSMIT
                  </button>
                </div>
              </div>

              {/* Quick Presets */}
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="label-cap" style={{ marginRight: '0.2rem' }}>PRESETS:</span>
                {QUICK_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    className="tac-btn tac-btn-outline tac-btn-sm"
                    onClick={() => handleSelectQuickCommand(cmd)}
                    style={{ fontSize: '0.65rem', padding: '0.15rem 0.45rem' }}
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            </form>

            {/* Recent Radio Traffic Log */}
            <div style={{ marginTop: '0.6rem', borderTop: '1px solid var(--border-muted)', paddingTop: '0.4rem' }}>
              <div className="label-cap" style={{ marginBottom: '0.3rem', color: 'var(--text-muted)' }}>RECENT RADIO TRAFFIC LOG:</div>
              {radioMessages.length === 0 ? (
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  No radio traffic recorded on Command Net.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', maxHeight: '110px', overflowY: 'auto' }}>
                  {[...radioMessages].reverse().map((msg) => (
                    <div
                      key={msg.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.25rem 0.5rem',
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-muted)',
                        borderRadius: 'var(--radius-xs)',
                        fontSize: '0.72rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="mono" style={{ color: 'var(--amber)', fontWeight: 700 }}>
                          T+{formatClock(msg.timestamp)}
                        </span>
                        <span className="mono" style={{ color: 'var(--text-heading)', fontWeight: 800 }}>
                          {msg.sender} → {msg.recipient}:
                        </span>
                        <span style={{ color: 'var(--text-primary)' }}>"{msg.message}"</span>
                      </div>

                      <div>
                        {msg.status === 'ACKNOWLEDGED' ? (
                          <span className="tac-badge tac-badge-online" style={{ fontSize: '0.6rem' }}>
                            <CheckCircle size={9} /> ACKNOWLEDGED
                          </span>
                        ) : (
                          <span className="tac-badge tac-badge-delayed" style={{ fontSize: '0.6rem' }}>
                            DELIVERED (PENDING ACK)
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 6. FINAL: COMMAND TACTICAL DECISION REQUIRED */}
        <div className="tac-panel" style={{ border: '1px solid var(--border-strong)' }}>
          <div className="tac-panel-header" style={{ background: '#1c221c' }}>
            <span className="tac-panel-title">
              <Shield size={13} color="var(--olive)" />
              COMMAND TACTICAL ACTION (DECISION REQUIRED)
            </span>
            <span className="tac-badge tac-badge-amber">FORMAL AUDIT RECORD</span>
          </div>

          <div className="tac-panel-body" style={{ padding: '0.75rem' }}>
            {!showDecisionPanel && !decisionSubmitted ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div className="mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-heading)' }}>
                    SUBMIT FINAL TACTICAL DECISION FOR OPERATION GREY SIGNAL
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Choose course of action based on current intelligence and radio acknowledgments.
                  </div>
                </div>
                <button
                  id="btn-open-decision-panel"
                  className="tac-btn tac-btn-primary"
                  onClick={() => setShowDecisionPanel(true)}
                >
                  LOG TACTICAL DECISION
                </button>
              </div>
            ) : decisionSubmitted && !showDecisionPanel ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <CheckCircle size={18} color="var(--op-green)" />
                  <div>
                    <div className="mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--op-green)' }}>
                      TACTICAL DECISION RECORDED IN AUDIT LEDGER
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Decision action and rationale captured for After Action Review.
                    </div>
                  </div>
                </div>
                <button
                  className="tac-btn tac-btn-outline tac-btn-sm"
                  onClick={() => { setShowDecisionPanel(true); setDecisionSubmitted(false); }}
                >
                  LOG REVISED DECISION
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                
                {validationError && (
                  <div className="tac-alert-warning" style={{ padding: '0.4rem 0.6rem', marginBottom: 0 }}>
                    <AlertTriangle size={14} color="var(--warning)" />
                    <span style={{ fontSize: '0.75rem', color: 'var(--warning)', fontWeight: 700 }}>{validationError}</span>
                  </div>
                )}

                {/* 1. Course of Action */}
                <div>
                  <label className="label-cap" style={{ display: 'block', marginBottom: '0.35rem' }}>
                    1. SELECT TACTICAL COURSE OF ACTION (COA)
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4rem' }}>
                    {DECISION_ACTIONS.map((opt) => (
                      <div
                        key={opt.action}
                        onClick={() => setSelectedAction(opt.action)}
                        style={{
                          padding: '0.5rem 0.6rem',
                          background: selectedAction === opt.action ? 'var(--bg-active)' : 'var(--bg-secondary)',
                          border: `1px solid ${selectedAction === opt.action ? 'var(--olive)' : 'var(--border-primary)'}`,
                          borderRadius: 'var(--radius-xs)',
                          cursor: 'pointer',
                        }}
                      >
                        <div className="mono" style={{ fontSize: '0.74rem', fontWeight: 800, color: selectedAction === opt.action ? 'var(--text-heading)' : 'var(--text-secondary)' }}>
                          {opt.label}
                        </div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                          {opt.desc}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Rationale Tags */}
                <div>
                  <label className="label-cap" style={{ display: 'block', marginBottom: '0.35rem' }}>
                    2. KEY UNCERTAINTY & RATIONALE FACTORS (SELECT ALL APPLICABLE)
                  </label>
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    {RATIONALE_TAGS.map((tag) => {
                      const isSelected = selectedTags.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          className={`tac-btn tac-btn-sm ${isSelected ? 'tac-btn-amber' : 'tac-btn-outline'}`}
                          onClick={() => toggleTag(tag.id)}
                          style={{ fontSize: '0.68rem', padding: '0.2rem 0.5rem' }}
                        >
                          {tag.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Substantive Justification */}
                <div>
                  <label className="label-cap" htmlFor="decision-rationale-text" style={{ display: 'block', marginBottom: '0.25rem' }}>
                    3. TACTICAL JUSTIFICATION / DECISION RATIONALE (REQUIRED)
                  </label>
                  <textarea
                    id="decision-rationale-text"
                    className="tac-textarea"
                    value={freeText}
                    onChange={(e) => setFreeText(e.target.value)}
                    placeholder="Provide operational rationale: e.g. Ground sweep contradicted by UAV delay; holding Sector Alpha staging area until Cyber restores telemetry..."
                    style={{ minHeight: '60px' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <button className="tac-btn tac-btn-outline" onClick={() => setShowDecisionPanel(false)}>
                    CANCEL
                  </button>
                  <button
                    id="btn-confirm-decision"
                    className="tac-btn tac-btn-primary"
                    disabled={!selectedAction}
                    onClick={handleSubmitDecision}
                  >
                    <Send size={12} /> CONFIRM & LOG TACTICAL DECISION
                  </button>
                </div>

              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Commander;
