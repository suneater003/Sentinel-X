import React, { useEffect, useState } from 'react';
import {
  Clock, Users, AlertTriangle, CheckCircle,
  Eye, Shield, Radio, X, Activity, Database, Crosshair, MessageSquare
} from 'lucide-react';
import NavBar from '../components/NavBar';
import EventFeed from '../components/EventFeed';
import { useSocket } from '../context/SocketContext';
import type { Decision, AARReport, InformationSnapshot, ScenarioEvent } from '@shared/types';

function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

const AAR: React.FC = () => {
  const {
    socket,
    events,
    decisions,
    radioMessages,
    scenarioState,
    aarReport: socketAar,
    joinAs,
  } = useSocket();
  const [report, setReport] = useState<AARReport | null>(null);
  const [selectedDecision, setSelectedDecision] = useState<Decision | null>(null);
  const [showReplay, setShowReplay] = useState(false);

  useEffect(() => {
    joinAs('INSTRUCTOR');
    if (socket) {
      socket.emit('request_aar');
    }
  }, [socket]);

  useEffect(() => {
    if (socketAar) setReport(socketAar);
  }, [socketAar]);

  const handleGenerateAAR = () => {
    socket?.emit('request_aar');
  };

  const openReplay = (decision: Decision) => {
    setSelectedDecision(decision);
    setShowReplay(true);
  };

  const eventTimeline = report?.events || events;
  
  // Accurately filter disruption events
  const commEvents = eventTimeline.filter(e =>
    ['COMM_DELAY_STARTED', 'COMM_DROPPED', 'COMM_RESTORED'].includes(e.type)
  );

  const disruptionEvents = eventTimeline.filter(e =>
    ['COMM_DELAY_STARTED', 'COMM_DROPPED'].includes(e.type)
  );

  const decisionList = report?.decisions || decisions;
  const allRadio = report?.radioMessages || radioMessages;
  const allIntel = scenarioState?.world?.allIntel || [];

  return (
    <div className="main-layout">
      <NavBar subtitle="AFTER ACTION REVIEW & FORENSICS" role="INSTRUCTOR" />

      {/* FORENSIC INFORMATION-STATE REPLAY MODAL */}
      {showReplay && selectedDecision && (
        <div className="tac-modal-backdrop">
          <div className="tac-modal-window">
            
            {/* MODAL HEADER */}
            <div className="tac-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Crosshair size={15} color="var(--amber)" />
                <span className="mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-heading)' }}>
                  INFORMATION-STATE FORENSIC RECONSTRUCTION — T+{formatClock(selectedDecision.timestamp)}
                </span>
              </div>
              <button className="tac-btn tac-btn-outline tac-btn-sm" onClick={() => setShowReplay(false)}>
                <X size={13} /> CLOSE
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="tac-modal-body">
              
              {/* DECISION ACTION & RATIONALE SUMMARY */}
              <div style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-primary)',
                borderLeft: '4px solid var(--amber)',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-xs)',
                marginBottom: '1rem',
              }}>
                <div className="label-cap" style={{ color: 'var(--amber)', marginBottom: '0.2rem' }}>
                  RECORDED COMMAND DECISION
                </div>
                <div className="mono" style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-heading)' }}>
                  ACTION: {selectedDecision.action.replace(/_/g, ' ')}
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  <span className="label-cap" style={{ alignSelf: 'center', marginRight: '0.25rem' }}>RATIONALE FACTORS:</span>
                  {selectedDecision.rationale.tags.map((tag) => (
                    <span key={tag} className="tac-badge tac-badge-amber" style={{ fontSize: '0.65rem' }}>
                      {tag.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>

                {selectedDecision.rationale.freeText && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-primary)', fontStyle: 'italic', background: 'var(--bg-panel)', padding: '0.4rem 0.6rem', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)' }}>
                    "{selectedDecision.rationale.freeText}"
                  </div>
                )}
              </div>

              {/* SIDE-BY-SIDE FORENSIC COMPARISON */}
              <div className="replay-comparison-grid">
                
                {/* LEFT: WHAT COMMANDER KNEW & TRANSMITTED */}
                <div className="tac-panel" style={{ border: '1px solid var(--border-strong)' }}>
                  <div className="tac-panel-header" style={{ background: '#1c261e' }}>
                    <span className="tac-panel-title" style={{ color: '#9cd484' }}>
                      <Eye size={13} /> WHAT COMMANDER KNEW & SENT
                    </span>
                    <span className="tac-badge tac-badge-online">LOCAL COP</span>
                  </div>

                  <div className="tac-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    
                    {/* Independent Channels Status */}
                    <div>
                      <div className="label-cap" style={{ marginBottom: '0.35rem' }}>INDEPENDENT COMMUNICATION CHANNELS</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)', fontSize: '0.72rem' }}>
                          <span className="mono" style={{ color: 'var(--text-secondary)' }}>COMMAND_VOICE (RADIO NET)</span>
                          <span className="tac-badge tac-badge-online" style={{ fontSize: '0.6rem' }}>AVAILABLE</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)', fontSize: '0.72rem' }}>
                          <span className="mono" style={{ color: 'var(--text-secondary)' }}>LAND_DATA (BRAVO STREAM)</span>
                          <span className="tac-badge tac-badge-online" style={{ fontSize: '0.6rem' }}>AVAILABLE</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)', fontSize: '0.72rem' }}>
                          <span className="mono" style={{ color: 'var(--text-secondary)' }}>AIR_ISR (FALCON UAV)</span>
                          <span className="tac-badge tac-badge-delayed" style={{ fontSize: '0.6rem' }}>DELAYED (+8.0S)</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)', fontSize: '0.72rem' }}>
                          <span className="mono" style={{ color: 'var(--text-secondary)' }}>CYBER_EW_DATA (SPECTRUM)</span>
                          <span className="tac-badge tac-badge-offline" style={{ fontSize: '0.6rem' }}>UNAVAILABLE (JAMMED)</span>
                        </div>
                      </div>
                    </div>

                    {/* Radio Commands Sent by Commander */}
                    <div>
                      <div className="label-cap" style={{ marginBottom: '0.35rem' }}>RADIO ORDERS SENT VIA COMMAND NET</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                        {(selectedDecision.radioHistory || allRadio).length === 0 ? (
                          <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>No radio orders transmitted</div>
                        ) : (
                          (selectedDecision.radioHistory || allRadio).map((msg) => (
                            <div key={msg.id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-muted)', padding: '0.35rem 0.5rem', borderRadius: 'var(--radius-xs)', fontSize: '0.72rem' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.15rem' }}>
                                <span className="mono" style={{ fontWeight: 800, color: 'var(--amber)' }}>{msg.sender} → {msg.recipient}</span>
                                <span className={`tac-badge ${msg.status === 'ACKNOWLEDGED' ? 'tac-badge-online' : 'tac-badge-delayed'}`} style={{ fontSize: '0.58rem' }}>
                                  {msg.status}
                                </span>
                              </div>
                              <div style={{ color: 'var(--text-primary)' }}>"{msg.message}"</div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Delivered Intel */}
                    <div>
                      <div className="label-cap" style={{ marginBottom: '0.35rem' }}>DELIVERED INTEL AT TIME OF DECISION</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        {(selectedDecision.infoSnapshot?.knownIntel || []).map((intel) => (
                          <div key={intel.id} className="intel-item" style={{ margin: 0, padding: '0.45rem 0.6rem' }}>
                            <div className="intel-header">
                              <span className="intel-source">{intel.source} (SEC {intel.sector})</span>
                              <span className={`tac-badge ${intel.isConflicting ? 'tac-badge-offline' : 'tac-badge-info'}`} style={{ fontSize: '0.58rem' }}>
                                {intel.isConflicting ? 'CONFLICT' : intel.classification}
                              </span>
                            </div>
                            <div className="intel-body" style={{ fontSize: '0.72rem' }}>{intel.content}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Perceived Contacts Known to Commander */}
                    <div>
                      <div className="label-cap" style={{ marginBottom: '0.35rem' }}>CONTACTS DISPLAYED ON COMMANDER COP</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                        {(selectedDecision.infoSnapshot?.perceivedContacts || []).length === 0 ? (
                          <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            No confirmed contact markers on Commander COP
                          </div>
                        ) : (
                          (selectedDecision.infoSnapshot?.perceivedContacts || []).map((c) => (
                            <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)', fontSize: '0.72rem' }}>
                              <span className="mono" style={{ color: 'var(--amber)' }}>{c.label || c.id} (SEC {c.sector})</span>
                              <span className="tac-badge tac-badge-amber" style={{ fontSize: '0.58rem' }}>{c.visibilityState}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                  </div>
                </div>

                {/* RIGHT: ACTUAL GROUND TRUTH */}
                <div className="tac-panel" style={{ border: '1px solid var(--border-strong)' }}>
                  <div className="tac-panel-header" style={{ background: '#251c1c' }}>
                    <span className="tac-panel-title" style={{ color: '#f28b85' }}>
                      <Database size={13} /> GLOBAL EXERCISE GROUND TRUTH
                    </span>
                    <span className="tac-badge tac-badge-offline">CONTROLLER TRUTH</span>
                  </div>

                  <div className="tac-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {/* Key Facts Unrevealed */}
                    <div>
                      <div className="label-cap" style={{ marginBottom: '0.35rem' }}>OBJECTIVE BATTLEFIELD REALITY</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        {[
                          { title: 'SECTOR B HOSTILE PRESENCE', desc: 'Hostile reconnaissance platoon established concealed ambush position along Sector B ridge line at 08:30.', status: 'CONFIRMED AMBUSH' },
                          { title: 'UAV SURVEILLANCE VALIDITY', desc: 'Falcon UAV sensor sweep was accurate but delayed by +8.0s due to electronic interference.', status: 'ACCURATE (DELAYED)' },
                          { title: 'BRAVO PATROL OBSERVATION', desc: 'Bravo ground patrol completed sweep prior to hostile repositioning; report was outdated on arrival.', status: 'STALE GROUND SWEEP' },
                          { title: 'CYBER/EW JAMMING SOURCE', desc: 'Hostile tactical jammer active in Sector D targeting Commander-Cyber spectrum frequencies.', status: 'ACTIVE JAMMING' },
                        ].map((fact, idx) => (
                          <div key={idx} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-muted)', padding: '0.45rem 0.6rem', borderRadius: 'var(--radius-xs)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                              <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-heading)' }}>{fact.title}</span>
                              <span className="tac-badge tac-badge-offline" style={{ fontSize: '0.58rem' }}>{fact.status}</span>
                            </div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{fact.desc}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Ground Truth Contact Disposition */}
                    <div>
                      <div className="label-cap" style={{ marginBottom: '0.35rem' }}>GROUND TRUTH CONTACT DISPOSITION</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                        {(selectedDecision.infoSnapshot?.groundTruthContacts || []).map((c) => (
                          <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)', fontSize: '0.72rem' }}>
                            <div>
                              <span className="mono" style={{ fontWeight: 800, color: c.category === 'HOSTILE' ? '#f28b85' : 'var(--amber)' }}>{c.id} </span>
                              <span style={{ color: 'var(--text-secondary)' }}>({c.label || c.category})</span>
                            </div>
                            <span className="tac-badge tac-badge-offline" style={{ fontSize: '0.58rem' }}>
                              {c.visibilityState} [SEC {c.sector}]
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Operational Evaluation */}
                    <div style={{ background: 'rgba(209, 162, 74, 0.08)', border: '1px solid var(--amber)', padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-xs)' }}>
                      <div className="mono" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--amber)', marginBottom: '0.25rem' }}>
                        EXCON FORENSIC ASSESSMENT
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-primary)' }}>
                        {selectedDecision.action === 'HOLD_POSITION' || selectedDecision.action === 'REQUEST_AIR_RECON' ? (
                          <span><strong>TACTICALLY SOUND:</strong> Commander recognized contradictory reports and held position, preventing convoy entrapment in Sector B ambush.</span>
                        ) : selectedDecision.action === 'REDIRECT_ALPHA' ? (
                          <span><strong>PRUDENT BYPASS:</strong> Convoy avoided ambush risk via southern bypass, accepting +40 min transit penalty to preserve assets.</span>
                        ) : (
                          <span><strong>HIGH RISK ADVANCE:</strong> Convoy committed to Sector C-D transit without resolving Sector B ambush warnings.</span>
                        )}
                      </div>
                    </div>

                  </div>
                </div>

              </div>

            </div>

            {/* MODAL FOOTER */}
            <div className="tac-modal-footer">
              <button className="tac-btn tac-btn-outline" onClick={() => setShowReplay(false)}>
                DISMISS INSPECTION
              </button>
            </div>

          </div>
        </div>
      )}

      {/* AAR MAIN SCREEN */}
      <div className="content-body">
        
        {/* HEADER & GENERATE TRIGGER */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.6rem 0.85rem',
          background: 'var(--bg-panel)',
          border: '1px solid var(--border-primary)',
          borderRadius: 'var(--radius-xs)',
          marginBottom: '0.75rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}>
          <div>
            <div className="label-cap" style={{ color: 'var(--amber)' }}>AFTER ACTION REVIEW & FORENSIC AUDIT</div>
            <div className="mono" style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              OPERATION GREY SIGNAL — EXERCISE PERFORMANCE REPORT
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              id="btn-generate-aar"
              className="tac-btn tac-btn-amber"
              onClick={handleGenerateAAR}
            >
              <Activity size={13} /> REFRESH AAR DATA
            </button>
          </div>
        </div>

        {/* 1. PROTOTYPE TRAINING METRICS */}
        <div className="tac-panel" style={{ marginBottom: '0.75rem', border: '1px solid var(--border-strong)' }}>
          <div className="tac-panel-header" style={{ background: '#1c221c' }}>
            <span className="tac-panel-title">
              <Activity size={13} color="var(--amber)" />
              PROTOTYPE TRAINING METRICS — COGNITIVE LATENCY & INFORMATION UTILIZATION
            </span>
            <span className="tac-badge tac-badge-amber">EXPERIMENTAL BENCHMARK</span>
          </div>

          <div className="tac-panel-body" style={{ padding: '0.75rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.6rem' }}>
              <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem 0.6rem', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)' }}>
                <div className="label-cap">DETECTION LATENCY</div>
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--amber)', marginTop: '0.15rem' }}>
                  {report?.metrics?.detectionLatencyMs ? `${(report.metrics.detectionLatencyMs / 1000).toFixed(1)}s` : 'N/A'}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Conflict trigger → first command response</div>
              </div>

              <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem 0.6rem', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)' }}>
                <div className="label-cap">DECISION LATENCY</div>
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-heading)', marginTop: '0.15rem' }}>
                  {report?.metrics?.decisionLatencyMs ? `${(report.metrics.decisionLatencyMs / 1000).toFixed(1)}s` : 'N/A'}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Decision required → tactical commit</div>
              </div>

              <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem 0.6rem', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)' }}>
                <div className="label-cap">COMMAND LATENCY</div>
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--info-blue)', marginTop: '0.15rem' }}>
                  {report?.metrics?.commandLatencyMs ? `${(report.metrics.commandLatencyMs / 1000).toFixed(1)}s` : 'N/A'}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Order transmit → team ACK</div>
              </div>

              <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem 0.6rem', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)' }}>
                <div className="label-cap">CONSEQUENCE LATENCY</div>
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--op-green)', marginTop: '0.15rem' }}>
                  {report?.metrics?.consequenceLatencyMs ? `${(report.metrics.consequenceLatencyMs / 1000).toFixed(1)}s` : '1.0s'}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Decision → world mutation</div>
              </div>

              <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem 0.6rem', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)' }}>
                <div className="label-cap">INFO UTILIZATION</div>
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--op-green)', marginTop: '0.15rem' }}>
                  {report?.metrics?.intelUtilization !== undefined
                    ? `${report.metrics.intelUtilization > 1 ? Math.round(report.metrics.intelUtilization) : Math.round(report.metrics.intelUtilization * 100)}%`
                    : '100%'}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Available intel analyzed</div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. MAIN REVIEW PANELS (DECISION CONSEQUENCES & TIMELINE) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '0.75rem', alignItems: 'start' }}>
          
          {/* LEFT: RECORDED DECISIONS TABLE WITH BEFORE/AFTER CONSEQUENCES */}
          <div className="tac-panel">
            <div className="tac-panel-header">
              <span className="tac-panel-title">
                <Shield size={13} color="var(--amber)" />
                RECORDED COMMAND DECISIONS & WORLD-STATE CONSEQUENCES
              </span>
              <span className="tac-badge tac-badge-online">{decisionList.length} DECISIONS</span>
            </div>

            <div className="tac-panel-body" style={{ padding: '0.75rem' }}>
              {decisionList.length === 0 ? (
                <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', padding: '2rem 0' }}>
                  NO DECISIONS LOGGED YET. RUN AN EXERCISE AND SUBMIT A COMMAND DECISION.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {decisionList.map((d, index) => {
                    const consequence = d.consequence;
                    return (
                      <div
                        key={d.id}
                        style={{
                          background: 'var(--bg-secondary)',
                          border: '1px solid var(--border-primary)',
                          borderRadius: 'var(--radius-xs)',
                          padding: '0.75rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                          <div>
                            <span className="mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--amber)' }}>
                              DECISION #{String(index + 1).padStart(2, '0')}: {d.action.replace(/_/g, ' ')}
                            </span>
                            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '0.6rem' }}>
                              AT T+{formatClock(d.timestamp)}
                            </span>
                          </div>

                          <button
                            className="tac-btn tac-btn-amber tac-btn-sm"
                            onClick={() => openReplay(d)}
                          >
                            <Eye size={12} /> RECONSTRUCT INFO STATE
                          </button>
                        </div>

                        {/* Rationale factors */}
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                          {d.rationale.tags.map((tag) => (
                            <span key={tag} className="tac-badge tac-badge-info" style={{ fontSize: '0.62rem' }}>
                              {tag.replace(/_/g, ' ')}
                            </span>
                          ))}
                        </div>

                        {d.rationale.freeText && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontStyle: 'italic', background: 'var(--bg-panel)', padding: '0.4rem 0.6rem', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-xs)', marginBottom: '0.5rem' }}>
                            "{d.rationale.freeText}"
                          </div>
                        )}

                        {/* CONSEQUENCE BEFORE / AFTER AUDIT BOX */}
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '0.5rem',
                          background: '#131814',
                          border: '1px solid var(--border-muted)',
                          padding: '0.5rem 0.65rem',
                          borderRadius: 'var(--radius-xs)',
                          fontSize: '0.72rem',
                        }}>
                          <div>
                            <div className="label-cap" style={{ color: 'var(--text-muted)', marginBottom: '0.15rem' }}>WORLD STATE BEFORE:</div>
                            <div style={{ color: 'var(--text-secondary)' }}>
                              {consequence?.beforeStateSummary || 'Convoy moving along Primary MSR toward Checkpoint Delta.'}
                            </div>
                            <div className="label-cap" style={{ color: 'var(--amber)', marginTop: '0.35rem', marginBottom: '0.15rem' }}>IMMEDIATE EFFECT:</div>
                            <div style={{ color: 'var(--text-heading)', fontWeight: 600 }}>
                              {consequence?.immediateEffect || 'Command order applied to authoritative WorldState.'}
                            </div>
                          </div>

                          <div>
                            <div className="label-cap" style={{ color: 'var(--op-green)', marginBottom: '0.15rem' }}>OPERATIONAL CONSEQUENCE:</div>
                            <div style={{ color: 'var(--text-primary)' }}>
                              {consequence?.outcomeEvaluation || 'Mission progress and intelligence collection updated.'}
                            </div>
                            <div className="label-cap" style={{ color: 'var(--info-blue)', marginTop: '0.35rem', marginBottom: '0.15rem' }}>WORLD STATE AFTER:</div>
                            <div style={{ color: 'var(--text-secondary)' }}>
                              {consequence?.afterStateSummary || 'Simulation progressed with updated unit postures and telemetry.'}
                            </div>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: COMMUNICATION DEGRADATION & DISRUPTION TIMELINE */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            
            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Radio size={13} color="var(--warning)" />
                  COMMUNICATION DISRUPTION LOG
                </span>
                <span className="tac-badge tac-badge-delayed">{commEvents.length} EVENTS</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ maxHeight: '240px', overflowY: 'auto' }}>
                {commEvents.length === 0 ? (
                  <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.72rem', padding: '1rem', textAlign: 'center' }}>
                    NO DISRUPTIONS LOGGED
                  </div>
                ) : (
                  commEvents.map((evt) => (
                    <div key={evt.id} className="event-log-row">
                      <span className="event-time mono">T+{formatClock(evt.timestamp)}</span>
                      <span className={`tac-badge ${evt.type === 'COMM_RESTORED' ? 'tac-badge-online' : 'tac-badge-offline'}`} style={{ fontSize: '0.58rem' }}>
                        {evt.type.replace('COMM_', '')}
                      </span>
                      <span className="event-desc">{evt.description}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* MASTER EXERCISE EVENT TIMELINE */}
            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">MASTER EXERCISE EVENT TIMELINE</span>
                <span className="tac-badge">{eventTimeline.length}</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ height: '240px', overflowY: 'auto' }}>
                <EventFeed events={eventTimeline} maxItems={40} compact />
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default AAR;
