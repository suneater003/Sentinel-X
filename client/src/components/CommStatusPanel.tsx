import React from 'react';
import type { CommunicationLink, CommStatus } from '@shared/types';
import { Radio, AlertTriangle, WifiOff, Clock } from 'lucide-react';

interface CommStatusPanelProps {
  commLinks: Record<string, CommunicationLink>;
  viewerRole?: string;
}

const statusConfig: Record<CommStatus, { label: string; badgeClass: string; icon: React.ReactNode }> = {
  ONLINE: {
    label: 'LINK AVAILABLE',
    badgeClass: 'tac-badge-online',
    icon: <Radio size={10} />,
  },
  DELAYED: {
    label: 'LINK DEGRADED',
    badgeClass: 'tac-badge-delayed',
    icon: <Clock size={10} />,
  },
  DROPPED: {
    label: 'LINK UNAVAILABLE',
    badgeClass: 'tac-badge-offline',
    icon: <WifiOff size={10} />,
  },
  DEGRADED: {
    label: 'LINK DEGRADED',
    badgeClass: 'tac-badge-delayed',
    icon: <AlertTriangle size={10} />,
  },
};

const roleLabel: Record<string, string> = {
  COMMANDER: 'CDR',
  LAND: 'LAND PATROL',
  AIR: 'AIR ISR',
  CYBER: 'CYBER/EW',
  INSTRUCTOR: 'HQ',
};

const CommStatusPanel: React.FC<CommStatusPanelProps> = ({ commLinks }) => {
  const entries = Object.entries(commLinks);

  if (entries.length === 0) {
    return (
      <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.72rem', textAlign: 'center', padding: '0.75rem 0' }}>
        NO TELEMETRY CHANNELS ACTIVE
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      {entries.map(([key, link]) => {
        const cfg = statusConfig[link.status] || statusConfig.ONLINE;
        return (
          <div
            key={key}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.45rem 0.6rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-primary)',
              borderRadius: 'var(--radius-xs)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-heading)' }}>
                {roleLabel[link.from] || link.from} ⇄ {roleLabel[link.to] || link.to}
              </span>
              <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                FREQ SECURE CH-0{(key.length % 5) + 1}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              {link.status === 'DELAYED' && (
                <span className="mono" style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--warning)' }}>
                  +{(link.delayMs / 1000).toFixed(1)}S DELAY
                </span>
              )}
              <span className={`tac-badge ${cfg.badgeClass}`}>
                {cfg.icon} {cfg.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CommStatusPanel;
