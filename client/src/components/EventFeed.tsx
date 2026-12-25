import React from 'react';
import type { ScenarioEvent, Severity } from '@shared/types';

const severityColor: Record<Severity, string> = {
  INFO: 'var(--text-primary)',
  WARNING: 'var(--warning)',
  CRITICAL: 'var(--critical)',
  SUCCESS: 'var(--op-green)',
};

const sourceClass: Record<string, string> = {
  COMMANDER: 'tac-badge tac-badge-info',
  LAND: 'tac-badge tac-badge-online',
  AIR: 'tac-badge tac-badge-info',
  CYBER: 'tac-badge tac-badge-offline',
  INSTRUCTOR: 'tac-badge tac-badge-amber',
  SYSTEM: 'tac-badge',
};

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

interface EventFeedProps {
  events: ScenarioEvent[];
  maxItems?: number;
  compact?: boolean;
}

const EventFeed: React.FC<EventFeedProps> = ({ events, maxItems = 50, compact = false }) => {
  const displayed = [...events].reverse().slice(0, maxItems);

  if (displayed.length === 0) {
    return (
      <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.72rem', padding: '1rem 0', textAlign: 'center' }}>
        NO EXERCISE EVENTS RECORDED
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', overflowY: 'auto', maxHeight: '100%' }}>
      {displayed.map((evt) => (
        <div key={evt.id} className="event-log-row">
          <span className="event-time mono">T+{formatTime(evt.timestamp)}</span>
          
          <span className={sourceClass[evt.source] || 'tac-badge'} style={{ fontSize: '0.62rem', padding: '0.1rem 0.35rem' }}>
            {evt.source}
          </span>

          {!compact && (
            <span className="mono" style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              [{evt.type}]
            </span>
          )}

          <span className="event-desc" style={{ color: severityColor[evt.severity] || 'var(--text-primary)' }}>
            {evt.description}
          </span>
        </div>
      ))}
    </div>
  );
};

export default EventFeed;
