import React from 'react';
import type {
  UnitPosition,
  ConvoyState,
  FalconUAVState,
  ActiveIncident,
  SimulatedContact,
  SensorState,
  ObjectiveState,
  ParticipantRole,
} from '@shared/types';
import { Shield, Crosshair, Radio, AlertTriangle, AlertCircle, Zap, CheckCircle, Navigation, Eye, Radar } from 'lucide-react';

interface TacticalMapProps {
  units: UnitPosition[];
  convoy?: ConvoyState;
  falconUav?: FalconUAVState;
  contacts?: SimulatedContact[];
  sensors?: SensorState[];
  objectives?: ObjectiveState[];
  activeIncidents?: ActiveIncident[];
  showSectors?: boolean;
  hasConflict?: boolean;
  isAirDelayed?: boolean;
  isCyberDropped?: boolean;
  userRole?: ParticipantRole;
  height?: string | number;
}

const unitStyles: Record<string, { fill: string; border: string; label: string; roleCode: string }> = {
  LAND: { fill: '#263321', border: '#788A63', label: 'LAND UNIT', roleCode: 'INF' },
  AIR: { fill: '#1b2a33', border: '#668695', label: 'AIR ASSET', roleCode: 'UAV' },
  CYBER: { fill: '#2a2228', border: '#9e7389', label: 'EW / CYBER', roleCode: 'EW' },
  COMMANDER: { fill: '#2b291d', border: '#D1A24A', label: 'COMMAND POST', roleCode: 'HQ' },
};

function formatEta(ms: number): string {
  if (ms <= 0) return '00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

const TacticalMap: React.FC<TacticalMapProps> = ({
  units,
  convoy,
  falconUav,
  contacts = [],
  sensors = [],
  objectives = [],
  activeIncidents = [],
  showSectors = true,
  hasConflict = false,
  isAirDelayed = false,
  isCyberDropped = false,
  userRole = 'COMMANDER',
  height = '100%',
}) => {
  // Convoy dynamic position and status
  const convoyX = convoy ? (convoy.x / 100) * 1000 : 180;
  const convoyY = convoy ? (convoy.y / 100) * 600 : 460;
  const isAlternateRoute = convoy?.route === 'ALTERNATE_SECTOR_F';
  const isConvoyHalted = convoy?.status === 'HALTED';
  const isObjectiveReached = convoy?.status === 'ARRIVED';

  // Falcon UAV dynamic position
  const uavUnit = units.find((u) => u.role === 'AIR');
  const uavX = falconUav ? (falconUav.x / 100) * 1000 : uavUnit ? (uavUnit.x / 100) * 1000 : 750;
  const uavY = falconUav ? (falconUav.y / 100) * 600 : uavUnit ? (uavUnit.y / 100) * 600 : 180;

  // Bravo Patrol Position
  const bravoUnit = units.find((u) => u.unitId === 'BRAVO-1');
  const bravoX = bravoUnit ? (bravoUnit.x / 100) * 1000 : 550;
  const bravoY = bravoUnit ? (bravoUnit.y / 100) * 600 : 360;

  // Ghost EW Position
  const ghostUnit = units.find((u) => u.unitId === 'GHOST-1');
  const ghostX = ghostUnit ? (ghostUnit.x / 100) * 1000 : 200;
  const ghostY = ghostUnit ? (ghostUnit.y / 100) * 600 : 420;

  return (
    <div
      className="tactical-map-viewport"
      style={{ height, minHeight: '380px', display: 'flex', flexDirection: 'column', position: 'relative' }}
      aria-label="Tactical Exercise Map"
    >
      {/* MAP HEADER / METADATA OVERLAY */}
      <div
        style={{
          position: 'absolute',
          top: 8,
          left: 10,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          background: 'rgba(17, 21, 18, 0.9)',
          border: '1px solid var(--border-primary)',
          padding: '0.25rem 0.5rem',
          borderRadius: 'var(--radius-xs)',
        }}
      >
        <Crosshair size={12} color="var(--olive)" />
        <span className="mono" style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-heading)' }}>
          GRID 44N-72W | SCALE 1:25,000 | DATUM WGS84
        </span>
        {userRole === 'INSTRUCTOR' && (
          <span className="tac-badge tac-badge-offline" style={{ fontSize: '0.55rem', padding: '0.1rem 0.35rem' }}>
            GROUND TRUTH ACTIVE
          </span>
        )}
      </div>

      {/* TOP-RIGHT MAP STATUS */}
      <div
        style={{
          position: 'absolute',
          top: 8,
          right: 10,
          zIndex: 10,
          display: 'flex',
          gap: '0.4rem',
          flexWrap: 'wrap',
        }}
      >
        {convoy && (
          <span
            className={`tac-badge ${isObjectiveReached ? 'tac-badge-online' : isConvoyHalted ? 'tac-badge-amber' : 'tac-badge-online'}`}
            style={{ fontSize: '0.62rem' }}
          >
            CONVOY: {convoy.status} ({convoy.speedKph} KM/H | ETA {formatEta(convoy.etaMs)})
          </span>
        )}
        {contacts.length > 0 && (
          <span className="tac-badge tac-badge-offline" style={{ fontSize: '0.62rem', background: '#351614' }}>
            CONTACTS: {contacts.length} {userRole === 'INSTRUCTOR' ? 'TRUTH' : 'PERCEIVED'}
          </span>
        )}
        {hasConflict && (
          <span className="tac-badge tac-badge-offline" style={{ fontSize: '0.62rem', background: '#3b1715' }}>
            <AlertTriangle size={10} /> SEC B CONFLICT
          </span>
        )}
        {isAirDelayed && (
          <span className="tac-badge tac-badge-delayed" style={{ fontSize: '0.62rem' }}>
            AIR ISR +8.0S
          </span>
        )}
        {isCyberDropped && (
          <span className="tac-badge tac-badge-offline" style={{ fontSize: '0.62rem' }}>
            EW SENSOR OFFLINE
          </span>
        )}
      </div>

      {/* SVG TACTICAL CARTOGRAPHY */}
      <div style={{ flex: 1, position: 'relative', width: '100%', height: '100%' }}>
        <svg
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid slice"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <defs>
            {/* Grid Pattern */}
            <pattern id="tacGridSmall" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1d261e" strokeWidth="0.8" />
            </pattern>
            <pattern id="tacGridLarge" width="100" height="100" patternUnits="userSpaceOnUse">
              <rect width="100" height="100" fill="url(#tacGridSmall)" />
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#2b382d" strokeWidth="1.2" />
            </pattern>
            {/* Contested hash pattern */}
            <pattern id="contestedPattern" width="12" height="12" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="12" stroke="#B84C45" strokeWidth="1.5" strokeOpacity="0.25" />
            </pattern>
          </defs>

          {/* Background Map Fill */}
          <rect width="1000" height="600" fill="#0f1410" />
          <rect width="1000" height="600" fill="url(#tacGridLarge)" />

          {/* Elevation Topography & Contour Lines */}
          <g opacity="0.3" stroke="#314033" fill="none" strokeWidth="1">
            <path d="M 50 150 Q 250 80 450 160 T 850 120" strokeDasharray="4,4" />
            <path d="M 100 380 Q 300 480 600 400 T 950 500" strokeDasharray="4,4" />
            <path d="M 20 500 Q 200 520 400 480 T 800 560" strokeDasharray="3,5" />
          </g>

          {/* TACTICAL SECTOR BOUNDARIES */}
          {showSectors && (
            <g id="sector-grid">
              {/* Sector B Contested Threat Area */}
              <rect
                x="600"
                y="50"
                width="350"
                height="220"
                fill={hasConflict ? 'url(#contestedPattern)' : 'rgba(184, 76, 69, 0.05)'}
                stroke={hasConflict ? '#B84C45' : '#452523'}
                strokeWidth={hasConflict ? '2' : '1.2'}
                strokeDasharray={hasConflict ? '6,6' : '3,3'}
              />
              <text x="615" y="80" fill={hasConflict ? '#B84C45' : '#69413f'} fontSize="14" fontWeight="800" fontFamily="monospace">
                SECTOR B [RIDGELINE DEFILADE]
              </text>

              {/* Sector C Staging Area */}
              <rect x="50" y="380" width="300" height="190" fill="rgba(110, 146, 91, 0.04)" stroke="#394834" strokeWidth="1.2" strokeDasharray="3,3" />
              <text x="65" y="405" fill="#586e51" fontSize="13" fontWeight="800" fontFamily="monospace">
                SECTOR C [STAGING AREA]
              </text>

              {/* Sector D Main Transit Corridor */}
              <rect x="370" y="340" width="400" height="230" fill="rgba(75, 95, 80, 0.04)" stroke="#364539" strokeWidth="1.2" strokeDasharray="3,3" />
              <text x="385" y="365" fill="#526856" fontSize="13" fontWeight="800" fontFamily="monospace">
                SECTOR D [TRANSIT CORRIDOR]
              </text>

              {/* Sector F Southern Bypass Corridor */}
              <rect x="220" y="490" width="560" height="90" fill={isAlternateRoute ? 'rgba(62, 123, 145, 0.08)' : 'rgba(30, 45, 35, 0.04)'} stroke={isAlternateRoute ? '#3e7b91' : '#28362a'} strokeWidth="1.2" strokeDasharray="4,4" />
              <text x="235" y="515" fill={isAlternateRoute ? '#5eb1d6' : '#3d5240'} fontSize="11" fontWeight="700" fontFamily="monospace">
                SECTOR F [SOUTHERN BYPASS AXIS]
              </text>

              {/* Sector E Forward Operating Base Destination */}
              <rect x="420" y="220" width="220" height="120" fill="rgba(209, 162, 74, 0.05)" stroke="#66522c" strokeWidth="1.2" strokeDasharray="3,3" />
              <text x="435" y="245" fill="#8c703b" fontSize="12" fontWeight="800" fontFamily="monospace">
                SECTOR E [FOB ECHO]
              </text>
            </g>
          )}

          {/* SENSOR FOOTPRINTS */}
          <g id="sensor-footprints">
            {/* 1. Falcon UAV ISR Footprint */}
            <circle
              cx={uavX}
              cy={uavY}
              r={180}
              fill={isAirDelayed ? 'rgba(200, 154, 69, 0.06)' : 'rgba(102, 134, 149, 0.08)'}
              stroke={isAirDelayed ? '#C89A45' : '#668695'}
              strokeWidth="1.2"
              strokeDasharray={isAirDelayed ? '4,4' : '2,4'}
            />
            {/* 2. Land Recon Patrol Footprint */}
            <circle
              cx={bravoX}
              cy={bravoY}
              r={140}
              fill="rgba(120, 138, 99, 0.06)"
              stroke="#788A63"
              strokeWidth="1"
              strokeDasharray="3,3"
            />
            {/* 3. Ghost EW Spectrum Coverage */}
            <circle
              cx={ghostX}
              cy={ghostY}
              r={280}
              fill={isCyberDropped ? 'rgba(184, 76, 69, 0.03)' : 'rgba(158, 115, 137, 0.05)'}
              stroke={isCyberDropped ? '#B84C45' : '#9e7389'}
              strokeWidth="1"
              strokeDasharray="4,6"
            />
          </g>

          {/* PRIMARY MSR ROAD AXIS */}
          <g id="primary-msr">
            <path
              d="M 180 460 L 400 460 L 680 460 L 780 320 L 520 280"
              fill="none"
              stroke={convoy?.route === 'BLOCKED' ? '#B84C45' : '#222d24'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 180 460 L 400 460 L 680 460 L 780 320 L 520 280"
              fill="none"
              stroke={convoy?.route === 'BLOCKED' ? '#B84C45' : '#475e4a'}
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeDasharray={convoy?.route === 'BLOCKED' ? '6,6' : 'none'}
            />
            {/* Checkpoint Alpha Marker */}
            <circle cx="400" cy="460" r="4" fill="#6E925B" />
            <text x="400" y="480" fill="#8A9E80" fontSize="9" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              CP ALPHA
            </text>
            {/* Checkpoint Delta Marker */}
            <circle cx="680" cy="460" r="4" fill={convoy?.route === 'BLOCKED' ? '#B84C45' : '#D1A24A'} />
            <text x="680" y="480" fill={convoy?.route === 'BLOCKED' ? '#B84C45' : '#D1A24A'} fontSize="9" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              CP DELTA
            </text>
          </g>

          {/* ALTERNATE SECTOR F BYPASS ROUTE */}
          {isAlternateRoute && (
            <g id="alternate-route-f">
              <path
                d="M 180 460 L 250 530 L 700 530 L 780 420 L 520 280"
                fill="none"
                stroke="#3e7b91"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path
                d="M 180 460 L 250 530 L 700 530 L 780 420 L 520 280"
                fill="none"
                stroke="#5eb1d6"
                strokeWidth="2"
                strokeDasharray="8,14"
              />
              <text x="475" y="550" fill="#5eb1d6" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                ALTERNATE BYPASS AXIS (SEC F)
              </text>
            </g>
          )}

          {/* OBJECTIVES */}
          {objectives.map((obj) => {
            const ox = (obj.position.x / 100) * 1000;
            const oy = (obj.position.y / 100) * 600;
            const isSecured = obj.status === 'SECURED';
            const isPending = obj.status === 'PENDING';

            return (
              <g key={obj.id} transform={`translate(${ox}, ${oy})`}>
                <circle
                  cx="0"
                  cy="0"
                  r={isSecured ? '18' : '15'}
                  fill={isSecured ? 'rgba(110, 146, 91, 0.2)' : 'rgba(209, 162, 74, 0.15)'}
                  stroke={isSecured ? '#6E925B' : '#D1A24A'}
                  strokeWidth="2"
                  strokeDasharray={isPending ? '4,4' : 'none'}
                />
                <circle cx="0" cy="0" r="4" fill={isSecured ? '#6E925B' : '#D1A24A'} />
                <text x="0" y="-18" fill={isSecured ? '#6E925B' : '#D1A24A'} fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  {obj.name.toUpperCase()} [{obj.status}]
                </text>
              </g>
            );
          })}

          {/* ACTIVE INCIDENT MARKERS */}
          {activeIncidents.map((incident) => {
            const incX = (incident.x / 100) * 1000;
            const incY = (incident.y / 100) * 600;
            const isCritical = incident.severity === 'CRITICAL' || incident.type === 'ROUTE_OBSTRUCTION';

            return (
              <g key={incident.id} transform={`translate(${incX}, ${incY})`}>
                <circle
                  cx="0"
                  cy="0"
                  r="18"
                  fill={isCritical ? 'rgba(184, 76, 69, 0.25)' : 'rgba(200, 154, 69, 0.2)'}
                  stroke={isCritical ? '#B84C45' : '#C89A45'}
                  strokeWidth="1.5"
                  strokeDasharray="3,3"
                />
                <circle cx="0" cy="0" r="6" fill={isCritical ? '#B84C45' : '#C89A45'} />
                <rect x="-55" y="16" width="110" height="15" fill="#140f0f" stroke={isCritical ? '#B84C45' : '#C89A45'} strokeWidth="1" rx="2" />
                <text x="0" y="27" fill={isCritical ? '#f28b85' : '#D1A24A'} fontSize="8" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  {incident.label.toUpperCase()}
                </text>
              </g>
            );
          })}

          {/* SIMULATED CONTACT LAYER (Fictional Hostile / Unknown Contacts) */}
          {contacts.map((contact) => {
            const isTrackLost = contact.visibilityState === 'TRACK_LOST';
            const pos = isTrackLost && contact.lastKnownPosition ? contact.lastKnownPosition : contact.position;
            const cx = (pos.x / 100) * 1000;
            const cy = (pos.y / 100) * 600;
            const isHostile = contact.category === 'HOSTILE';
            const color = isHostile ? '#B84C45' : '#D1A24A';

            return (
              <g
                key={contact.id}
                transform={`translate(${cx}, ${cy})`}
                opacity={isTrackLost ? 0.5 : 1}
                style={{ transition: 'transform 0.95s linear' }}
              >
                {/* NATO Diamond Contact Shape */}
                <polygon
                  points="0,-14 14,0 0,14 -14,0"
                  fill={isTrackLost ? 'rgba(50, 20, 20, 0.4)' : isHostile ? 'rgba(184, 76, 69, 0.3)' : 'rgba(209, 162, 74, 0.3)'}
                  stroke={color}
                  strokeWidth={contact.visibilityState === 'REACQUIRED' ? '2.5' : '1.8'}
                  strokeDasharray={contact.visibilityState === 'UNCERTAIN' || isTrackLost ? '3,3' : 'none'}
                />

                {/* Identification / Type Letter */}
                <text x="0" y="4" fill={color} fontSize="9" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  {isHostile ? 'RED' : '?'}
                </text>

                {/* Heading vector line if moving */}
                {contact.velocity > 0 && (
                  <line
                    x1="0"
                    y1="0"
                    x2={16 * Math.cos((contact.heading * Math.PI) / 180)}
                    y2={16 * Math.sin((contact.heading * Math.PI) / 180)}
                    stroke={color}
                    strokeWidth="1.5"
                  />
                )}

                {/* Label Badge */}
                <rect x="-45" y="16" width="90" height="15" fill="#140f0f" stroke={color} strokeWidth="0.8" rx="2" />
                <text x="0" y="27" fill={color} fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  {isTrackLost ? `[LKP] ${contact.id}` : `${contact.id} (${contact.visibilityState})`}
                </text>
              </g>
            );
          })}

          {/* FALCON UAV POSITION & NATO MARKER */}
          <g transform={`translate(${uavX}, ${uavY})`} style={{ transition: 'transform 0.95s linear' }}>
            <line x1="0" y1="0" x2="45" y2="-45" stroke={isAirDelayed ? '#C89A45' : '#668695'} strokeWidth="1" opacity="0.6" />
            <rect x="-18" y="-12" width="36" height="24" fill="#1b2a33" stroke={isAirDelayed ? '#C89A45' : '#668695'} strokeWidth="2" rx="2" />
            <text x="0" y="4" fill={isAirDelayed ? '#C89A45' : '#E2E8DF'} fontSize="9" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              UAV
            </text>
            <rect x="-35" y="16" width="70" height="14" fill="#111512" stroke="#394339" strokeWidth="1" rx="2" />
            <text x="0" y="26" fill="#C8CEC5" fontSize="7.5" fontWeight="600" fontFamily="monospace" textAnchor="middle">
              FALCON ({falconUav?.mission ? falconUav.mission.replace('ROUTINE_', '') : 'PATROL'})
            </text>
          </g>

          {/* DYNAMIC CONVOY UNIT */}
          <g transform={`translate(${convoyX}, ${convoyY})`} style={{ transition: 'transform 0.95s linear' }}>
            <circle
              cx="0"
              cy="0"
              r="24"
              fill={isConvoyHalted ? 'rgba(209, 162, 74, 0.12)' : 'rgba(110, 146, 91, 0.15)'}
              stroke={isConvoyHalted ? '#D1A24A' : '#6E925B'}
              strokeWidth="1.2"
              strokeDasharray={isConvoyHalted ? '3,3' : 'none'}
            />
            <rect
              x="-24"
              y="-16"
              width="48"
              height="32"
              fill="#2b291d"
              stroke={isConvoyHalted ? '#D1A24A' : '#6E925B'}
              strokeWidth="2.5"
              rx="3"
            />
            <text x="0" y="4" fill="#E2E8DF" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              CONVOY
            </text>
            <circle
              cx="17"
              cy="-10"
              r="4"
              fill={isConvoyHalted ? '#D1A24A' : isObjectiveReached ? '#6E925B' : '#6E925B'}
            />
            <rect x="-40" y="20" width="80" height="16" fill="#111512" stroke="#394339" strokeWidth="1" rx="2" />
            <text x="0" y="31" fill="#C8CEC5" fontSize="8" fontWeight="700" fontFamily="monospace" textAnchor="middle">
              {isObjectiveReached ? 'AT OBJ ECHO' : isConvoyHalted ? 'CONVOY: HALTED' : `CONVOY: ${convoy?.progressPercent || 0}%`}
            </text>
          </g>

          {/* OTHER FRIENDLY UNITS (Land Patrol, Ghost EW) */}
          {units.filter((u) => u.role !== 'AIR').map((unit) => {
            const posX = (unit.x / 100) * 1000;
            const posY = (unit.y / 100) * 600;
            const style = unitStyles[unit.role] || unitStyles['LAND'];
            const isStale = unit.role === 'CYBER' && isCyberDropped;

            return (
              <g key={unit.unitId} transform={`translate(${posX}, ${posY})`} style={{ transition: 'transform 0.95s linear' }}>
                <rect
                  x="-20"
                  y="-14"
                  width="40"
                  height="28"
                  fill={style.fill}
                  stroke={isStale ? '#B84C45' : style.border}
                  strokeWidth="2"
                  rx="2"
                />
                <text
                  x="0"
                  y="4"
                  fill={isStale ? '#B84C45' : '#E2E8DF'}
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {style.roleCode}
                </text>
                <rect
                  x="-35"
                  y="18"
                  width="70"
                  height="15"
                  fill="#111512"
                  stroke="#394339"
                  strokeWidth="1"
                  rx="2"
                />
                <text
                  x="0"
                  y="29"
                  fill="#C8CEC5"
                  fontSize="8"
                  fontWeight="600"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {unit.name.toUpperCase()}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* MAP FOOTER & TACTICAL LEGEND */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.4rem 0.75rem',
          background: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border-primary)',
          fontSize: '0.7rem',
        }}
      >
        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, background: '#2b291d', border: '2px solid #6E925B' }} />
            <span className="mono" style={{ color: 'var(--text-muted)' }}>CONVOY</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, background: '#263321', border: '1px solid #788A63' }} />
            <span className="mono" style={{ color: 'var(--text-muted)' }}>LAND PATROL</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, background: '#1b2a33', border: '1px solid #668695' }} />
            <span className="mono" style={{ color: 'var(--text-muted)' }}>AIR ISR</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, background: 'rgba(184, 76, 69, 0.4)', border: '1.5px solid #B84C45', transform: 'rotate(45deg)' }} />
            <span className="mono" style={{ color: '#f28b85' }}>HOSTILE CONTACT</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, background: 'rgba(209, 162, 74, 0.4)', border: '1.5px dashed #D1A24A', transform: 'rotate(45deg)' }} />
            <span className="mono" style={{ color: '#D1A24A' }}>UNKNOWN / LKP</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ display: 'inline-block', width: 16, height: 2, background: isAlternateRoute ? '#3e7b91' : '#556947' }} />
            <span className="mono" style={{ color: isAlternateRoute ? '#5eb1d6' : 'var(--text-muted)' }}>
              {isAlternateRoute ? 'ROUTE: SEC F BYPASS' : 'ROUTE: PRIMARY MSR'}
            </span>
          </div>
        </div>
        <div className="mono" style={{ color: 'var(--text-muted)' }}>
          {convoy ? `PROGRESS: ${convoy.progressPercent}% | SPEED: ${convoy.speedKph} KM/H` : 'SIMULATION ACTIVE'}
        </div>
      </div>
    </div>
  );
};

export default TacticalMap;
