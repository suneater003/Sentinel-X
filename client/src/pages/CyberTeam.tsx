import React, { useEffect } from 'react';
import NavBar from '../components/NavBar';
import EventFeed from '../components/EventFeed';
import CommStatusPanel from '../components/CommStatusPanel';
import TacticalMap from '../components/TacticalMap';
import { useSocket } from '../context/SocketContext';
import { WifiOff, Radio, Zap, Layers, CheckCircle, Crosshair } from 'lucide-react';

function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

const CyberTeam: React.FC = () => {
  const {
    intel,
    events,
    commLinks,
    scenarioState,
    radioMessages,
    joinAs,
    acknowledgeRadioMessage,
  } = useSocket();

  useEffect(() => {
    joinAs('CYBER');
  }, []);

  const visibleIntel = intel.filter(r => r.visibleTo?.includes('CYBER'));
  const world = scenarioState?.world;
  const cyberState = scenarioState?.participants?.CYBER;
  const units = world?.units || [];

  const cyberLink = commLinks['COMMANDER-CYBER'] || commLinks['CYBER-COMMANDER'];
  const isDropped = cyberLink?.status === 'DROPPED';

  const cyberEvents = events.filter(e =>
    e.target === 'ALL' || e.target === 'CYBER' || e.source === 'CYBER' ||
    e.type === 'EXERCISE_STARTED' || e.type === 'COMM_DROPPED' || e.type === 'COMM_RESTORED' ||
    e.type === 'RADIO_MESSAGE_SENT' || e.type === 'RADIO_ACKNOWLEDGED'
  );

  // Incoming unacknowledged orders for Cyber
  const incomingOrders = radioMessages.filter(
    (m) => m.recipient === 'CYBER' && m.status !== 'ACKNOWLEDGED'
  );

  return (
    <div className="main-layout">
      <NavBar subtitle="CYBER / ELECTRONIC WARFARE (EW) OPERATING SUITE" role="CYBER" />
      
      <div className="content-body">
        {/* HEADER */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.6rem 0.85rem',
          background: 'var(--bg-panel)',
          border: '1px solid var(--border-primary)',
          borderRadius: 'var(--radius-xs)',
          marginBottom: '0.6rem',
          flexWrap: 'wrap',
          gap: '0.6rem',
        }}>
          <div>
            <div className="label-cap" style={{ color: 'var(--critical)' }}>SPECTRUM OPERATIONS TERMINAL</div>
            <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              CYBER-01 (GHOST EW / RF INTERCEPT NODE)
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
            <span className="tac-badge tac-badge-online">COMMAND VOICE: AVAILABLE</span>
            <span className={`tac-badge ${isDropped ? 'tac-badge-offline' : 'tac-badge-online'}`}>
              {isDropped ? 'EW SENSOR DATA: SEVERED (JAMMED)' : 'EW SENSOR DATA: NOMINAL'}
            </span>
          </div>
        </div>

        {/* INCOMING COMMAND NOTIFICATION */}
        {incomingOrders.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '0.6rem' }}>
            {incomingOrders.map((order) => (
              <div
                key={order.id}
                className="tac-alert-warning"
                style={{
                  background: '#242013',
                  border: '1px solid var(--amber)',
                  borderLeft: '4px solid var(--amber)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.6rem 0.85rem',
                  marginBottom: 0,
                }}
              >
                <div>
                  <div className="mono" style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--amber)' }}>
                    INCOMING COMMAND ORDER FROM: {order.sender} (T+{formatClock(order.timestamp)})
                  </div>
                  <div className="mono" style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', marginTop: '0.2rem' }}>
                    "{order.message}"
                  </div>
                </div>

                <button
                  id={`btn-ack-${order.id}`}
                  className="tac-btn tac-btn-amber"
                  onClick={() => acknowledgeRadioMessage(order.id)}
                >
                  <CheckCircle size={13} /> ACKNOWLEDGE ORDER
                </button>
              </div>
            ))}
          </div>
        )}

        {/* CRITICAL SEVERED ALERT */}
        {isDropped && (
          <div className="tac-alert-conflict" style={{ marginBottom: '0.6rem', padding: '0.5rem 0.75rem' }}>
            <WifiOff size={18} color="var(--critical)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div className="mono" style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--critical)' }}>
                RF SPECTRUM SENSOR TELEMETRY DOWNLINK JAMMED
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-primary)' }}>
                Hostile tactical jammer active in Sector D. EW telemetry is isolated locally. However, COMMAND VOICE radio network remains online.
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '0.6rem', alignItems: 'start' }}>
          
          {/* LEFT: SPECTRUM SENSOR GRID & RADIO TRAFFIC */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            
            <div className="tac-panel" style={{ minHeight: '340px' }}>
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Crosshair size={13} color="var(--critical)" />
                  RF INTERCEPT / EMISSION SPECTRUM COP
                </span>
                <span className="tac-badge tac-badge-online">RF BEARING GRID</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ height: '320px' }}>
                <TacticalMap
                  units={units.filter(u => u.role === 'CYBER')}
                  convoy={world?.convoy}
                  contacts={cyberState?.perceivedContacts || []}
                  sensors={world?.sensors}
                  objectives={world?.objectives}
                  activeIncidents={world?.activeIncidents}
                  userRole="CYBER"
                />
              </div>
            </div>

            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Zap size={13} color="var(--critical)" />
                  RF SPECTRUM & ELECTRONIC EMISSION MATRIX
                </span>
                <span className={`tac-badge ${isDropped ? 'tac-badge-offline' : 'tac-badge-online'}`}>
                  {isDropped ? 'JAMMING ACTIVE' : 'CLEAR'}
                </span>
              </div>
              <div className="tac-panel-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem', padding: '0.6rem' }}>
                {[
                  { label: 'RF SPECTRUM', val: isDropped ? 'ACTIVE JAM' : 'CLEAN', status: isDropped ? 'crit' : 'ok' },
                  { label: 'EMISSIONS', val: isDropped ? 'BROADBAND NOISE' : 'NONE', status: isDropped ? 'crit' : 'ok' },
                  { label: 'COMMAND VOICE', val: 'AVAILABLE', status: 'ok' },
                  { label: 'COUNTER-UAS', val: 'STANDBY', status: 'warn' },
                  { label: 'JAMMING NODE', val: isDropped ? 'HOSTILE (SEC D)' : 'INACTIVE', status: isDropped ? 'warn' : 'ok' },
                  { label: 'EW DATA LINK', val: isDropped ? 'SEVERED' : 'LOCKED', status: isDropped ? 'crit' : 'ok' },
                ].map((item) => (
                  <div key={item.label} style={{ background: 'var(--bg-secondary)', padding: '0.4rem 0.5rem', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-xs)' }}>
                    <div className="label-cap">{item.label}</div>
                    <div className="mono" style={{ fontSize: '0.76rem', fontWeight: 800, marginTop: '0.15rem', color: item.status === 'crit' ? 'var(--critical)' : item.status === 'warn' ? 'var(--warning)' : 'var(--op-green)' }}>
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RADIO TRAFFIC LOG */}
            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Radio size={13} color="var(--amber)" />
                  COMMAND NET RADIO LOG
                </span>
                <span className="tac-badge tac-badge-online">{radioMessages.length} MSGS</span>
              </div>
              <div className="tac-panel-body" style={{ maxHeight: '140px', overflowY: 'auto' }}>
                {radioMessages.length === 0 ? (
                  <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0.75rem' }}>
                    NO RADIO TRAFFIC RECORDED
                  </div>
                ) : (
                  radioMessages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.3rem 0.5rem',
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

          </div>

          {/* RIGHT: INTEL & COMMUNICATIONS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">COMMUNICATION CHANNELS</span>
              </div>
              <div className="tac-panel-body">
                <CommStatusPanel commLinks={commLinks} viewerRole="CYBER" />
              </div>
            </div>

            <div className="tac-panel" style={{ flex: 1 }}>
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Layers size={13} color="var(--critical)" />
                  CYBER/EW INTERCEPT REPORTS
                </span>
                <span className="tac-badge tac-badge-info">{visibleIntel.length}</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ maxHeight: '240px', overflowY: 'auto' }}>
                {visibleIntel.length === 0 ? (
                  <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.72rem', padding: '1.25rem', textAlign: 'center' }}>
                    NO EW INTERCEPT DISPATCHED
                  </div>
                ) : (
                  visibleIntel.map((report) => (
                    <div key={report.id} className="intel-item" style={{ margin: '0.35rem' }}>
                      <div className="intel-header">
                        <span className="intel-source">{report.source} (SEC {report.sector})</span>
                        <span className="tac-badge tac-badge-info" style={{ fontSize: '0.58rem' }}>{report.classification}</span>
                      </div>
                      <div className="intel-body" style={{ fontSize: '0.72rem' }}>{report.content}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">CYBER / SPECTRUM LOG</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ height: '120px', overflowY: 'auto' }}>
                <EventFeed events={cyberEvents} maxItems={20} compact />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CyberTeam;
