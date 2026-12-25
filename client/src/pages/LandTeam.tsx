import React, { useEffect } from 'react';
import { Radio, Crosshair, Layers, CheckCircle, Send, MessageSquare } from 'lucide-react';
import NavBar from '../components/NavBar';
import EventFeed from '../components/EventFeed';
import CommStatusPanel from '../components/CommStatusPanel';
import TacticalMap from '../components/TacticalMap';
import { useSocket } from '../context/SocketContext';

function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

const LandTeam: React.FC = () => {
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
    joinAs('LAND');
  }, []);

  const visibleIntel = intel.filter(r => r.visibleTo?.includes('LAND'));
  const world = scenarioState?.world;
  const landState = scenarioState?.participants?.LAND;
  const units = world?.units || [];

  const landEvents = events.filter(e =>
    e.target === 'ALL' || e.target === 'LAND' || e.source === 'LAND' ||
    e.type === 'EXERCISE_STARTED' || e.type === 'COMM_DROPPED' || e.type === 'COMM_RESTORED' ||
    e.type === 'RADIO_MESSAGE_SENT' || e.type === 'RADIO_ACKNOWLEDGED'
  );

  // Incoming unacknowledged orders for Land
  const incomingOrders = radioMessages.filter(
    (m) => m.recipient === 'LAND' && m.status !== 'ACKNOWLEDGED'
  );

  return (
    <div className="main-layout">
      <NavBar subtitle="LAND PATROL RECONNAISSANCE" role="LAND" />
      
      <div className="content-body">
        {/* TOP STATUS HEADER */}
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
            <div className="label-cap" style={{ color: 'var(--op-green)' }}>GROUND PATROL TERMINAL</div>
            <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              LAND-02 (ALPHA & BRAVO PATROLS)
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
            <span className="tac-badge tac-badge-online">COMMAND VOICE: AVAILABLE</span>
            <span className="tac-badge tac-badge-online">LAND DATA: AVAILABLE</span>
          </div>
        </div>

        {/* INCOMING COMMAND NOTIFICATION / PUSH-TO-TALK RECEPTION */}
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

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '0.6rem', alignItems: 'start' }}>
          
          {/* LEFT: TACTICAL MAP & RADIO TRAFFIC */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div className="tac-panel" style={{ minHeight: '380px' }}>
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Crosshair size={13} color="var(--op-green)" />
                  GROUND PATROL COP
                </span>
                <span className="tac-badge tac-badge-online">SECTOR D SWEEP</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ height: '360px' }}>
                <TacticalMap
                  units={units.filter(u => u.role === 'LAND')}
                  convoy={world?.convoy}
                  contacts={landState?.perceivedContacts || []}
                  sensors={world?.sensors}
                  objectives={world?.objectives}
                  activeIncidents={world?.activeIncidents}
                  userRole="LAND"
                />
              </div>
            </div>

            {/* COMMAND VOICE TRAFFIC LOG */}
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

          {/* RIGHT: INTEL & TELEMETRY */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div className="tac-panel">
              <div className="tac-panel-header">
                <span className="tac-panel-title">COMMUNICATION CHANNELS</span>
              </div>
              <div className="tac-panel-body">
                <CommStatusPanel commLinks={commLinks} viewerRole="LAND" />
              </div>
            </div>

            <div className="tac-panel" style={{ flex: 1 }}>
              <div className="tac-panel-header">
                <span className="tac-panel-title">
                  <Layers size={13} color="var(--op-green)" />
                  GROUND RECON REPORTS
                </span>
                <span className="tac-badge tac-badge-info">{visibleIntel.length}</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ maxHeight: '240px', overflowY: 'auto' }}>
                {visibleIntel.length === 0 ? (
                  <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.72rem', padding: '1.25rem', textAlign: 'center' }}>
                    NO RECON REPORTS DISPATCHED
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
                <span className="tac-panel-title">LAND LOG</span>
              </div>
              <div className="tac-panel-body no-padding" style={{ height: '120px', overflowY: 'auto' }}>
                <EventFeed events={landEvents} maxItems={20} compact />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LandTeam;
