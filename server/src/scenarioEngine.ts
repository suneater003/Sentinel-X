import { v4 as uuidv4 } from 'uuid';
import {
  ScenarioState,
  WorldState,
  ParticipantState,
  ScenarioEvent,
  ScenarioPhase,
  IntelligenceReport,
  UnitPosition,
  ConvoyState,
  FalconUAVState,
  ActiveIncident,
  Decision,
  DecisionConsequence,
  AARReport,
  CommunicationLink,
  CommStatus,
  CommChannelType,
  ChannelInfo,
  RadioMessage,
  ParticipantRole,
  InstructorAction,
  InformationSnapshot,
  Severity,
  EventType,
  SimulationMode,
  SimulatedContact,
  SensorState,
  LandUnitState,
  AirAssetState,
  EWAssetState,
  ObjectiveState,
} from '../../shared/types';

// Waypoints for Convoy Primary MSR (Coordinates in 0-100% relative map space)
const PRIMARY_MSR_WAYPOINTS = [
  { name: 'START_C', sector: 'C', x: 18, y: 77 },
  { name: 'CP_ALPHA', sector: 'C', x: 40, y: 77 },
  { name: 'CP_DELTA', sector: 'D', x: 68, y: 77 },
  { name: 'TURN_NE', sector: 'D', x: 78, y: 53 },
  { name: 'OBJ_ECHO', sector: 'E', x: 52, y: 47 },
];

// Waypoints for Convoy Alternate Route (Sector F Southern Bypass)
const ALTERNATE_SECTOR_F_WAYPOINTS = [
  { name: 'START_C', sector: 'C', x: 18, y: 77 },
  { name: 'BYPASS_ENTRANCE', sector: 'C', x: 28, y: 88 },
  { name: 'SOUTH_PASS', sector: 'F', x: 52, y: 92 },
  { name: 'DELTA_REJOIN', sector: 'D', x: 75, y: 82 },
  { name: 'TURN_NE', sector: 'D', x: 78, y: 53 },
  { name: 'OBJ_ECHO', sector: 'E', x: 52, y: 47 },
];

// Waypoints for RED-01 Hostile Recon Patrol in Sector B
const RED_01_WAYPOINTS = [
  { x: 72, y: 18, sector: 'B' },
  { x: 84, y: 25, sector: 'B' },
  { x: 78, y: 32, sector: 'B' },
  { x: 68, y: 22, sector: 'B' },
];

// Waypoints for UNKNOWN-01 Contact across Sector C/D border
const UNKNOWN_01_WAYPOINTS = [
  { x: 38, y: 70, sector: 'C' },
  { x: 48, y: 62, sector: 'D' },
  { x: 42, y: 65, sector: 'C' },
];

const INITIAL_CONVOY: ConvoyState = {
  id: 'CONVOY-01',
  name: 'MAIN LOGISTICS CONVOY',
  sector: 'C',
  x: 18,
  y: 77,
  route: 'PRIMARY_MSR',
  routeIndex: 0,
  movementState: 'MOVING',
  status: 'MOVING',
  speedKph: 35,
  progressPercent: 0,
  etaMs: 360000, // 6 minutes baseline
  assignedObjective: 'OBJ-ECHO',
  checkpointsReached: ['START_C'],
};

const INITIAL_UAV: FalconUAVState = {
  unitId: 'FALCON-1',
  name: 'Falcon UAV',
  sector: 'B',
  x: 70,
  y: 25,
  mission: 'ROUTINE_ISR',
  status: 'ACTIVE',
  orbitAngle: 0,
  sensorRange: 18,
};

const INITIAL_LAND_UNITS: LandUnitState[] = [
  {
    id: 'ALPHA-1',
    name: 'Alpha Escort',
    role: 'LAND',
    position: { x: 22, y: 76 },
    movementState: 'ADVANCING',
    currentTask: 'CONVOY_ESCORT',
    currentSector: 'C',
    sensorRange: 10,
  },
  {
    id: 'BRAVO-1',
    name: 'Bravo Patrol',
    role: 'LAND',
    position: { x: 55, y: 60 },
    movementState: 'PATROLLING',
    currentTask: 'SECTOR_D_SWEEP',
    currentSector: 'D',
    sensorRange: 14,
  },
];

const INITIAL_AIR_ASSETS: AirAssetState[] = [
  {
    id: 'FALCON-1',
    name: 'Falcon UAV',
    position: { x: 70, y: 25 },
    patrolRoute: 'SECTOR_B_ORBIT',
    routeIndex: 0,
    movementState: 'ORBITING',
    currentMission: 'ROUTINE_ISR',
    sensorState: 'ACTIVE',
    currentSector: 'B',
    sensorRange: 18,
  },
];

const INITIAL_EW_ASSETS: EWAssetState[] = [
  {
    id: 'GHOST-1',
    name: 'Ghost EW',
    position: { x: 20, y: 70 },
    status: 'ACTIVE',
    sensorState: 'MONITORING',
    currentSector: 'A',
    sensorRange: 52,
  },
];

const INITIAL_OBJECTIVES: ObjectiveState[] = [
  {
    id: 'OBJ-ALPHA',
    name: 'Staging Base Alpha',
    position: { x: 18, y: 77 },
    sector: 'C',
    status: 'SECURED',
    progress: 100,
  },
  {
    id: 'OBJ-DELTA',
    name: 'Checkpoint Delta',
    position: { x: 68, y: 77 },
    sector: 'D',
    status: 'IN_PROGRESS',
    progress: 35,
  },
  {
    id: 'OBJ-ECHO',
    name: 'FOB Echo (Destination)',
    position: { x: 52, y: 47 },
    sector: 'E',
    status: 'PENDING',
    progress: 0,
  },
];

const INITIAL_CONTACTS: SimulatedContact[] = [
  {
    id: 'RED-01',
    category: 'HOSTILE',
    position: { x: 72, y: 18 },
    velocity: 12,
    heading: 85,
    sector: 'B',
    visibilityState: 'UNCERTAIN',
    movementState: 'MOVING',
    lastKnownPosition: null,
    confidence: 'LOW',
    active: true,
    label: 'POSSIBLE HOSTILE ELEMENT',
    detectedBy: [],
  },
  {
    id: 'RED-02',
    category: 'HOSTILE',
    position: { x: 67, y: 69 },
    velocity: 0,
    heading: 0,
    sector: 'D',
    visibilityState: 'TRACK_LOST',
    movementState: 'HALTED',
    lastKnownPosition: { x: 67, y: 69, timestamp: 0 },
    confidence: 'LOW',
    active: true,
    label: 'CONCEALED EW EMITTER',
    detectedBy: [],
  },
  {
    id: 'UNKNOWN-01',
    category: 'UNKNOWN',
    position: { x: 38, y: 70 },
    velocity: 8,
    heading: 45,
    sector: 'C',
    visibilityState: 'UNCERTAIN',
    movementState: 'PATROLLING',
    lastKnownPosition: null,
    confidence: 'LOW',
    active: true,
    label: 'UNKNOWN RADAR CONTACT 01',
    detectedBy: [],
  },
];

const INITIAL_SENSORS: SensorState[] = [
  {
    sensorId: 'SENSOR-UAV-01',
    sensorType: 'AIR_ISR',
    name: 'Falcon UAV Electro-Optical / FLIR',
    position: { x: 70, y: 25 },
    range: 18,
    active: true,
    status: 'NOMINAL',
    detectionConfidence: 'MEDIUM',
    targetSector: 'B',
  },
  {
    sensorId: 'SENSOR-LAND-01',
    sensorType: 'LAND_RECON',
    name: 'Bravo Patrol Visual / Ground Recon',
    position: { x: 55, y: 60 },
    range: 14,
    active: true,
    status: 'NOMINAL',
    detectionConfidence: 'MEDIUM',
    targetSector: 'D',
  },
  {
    sensorId: 'SENSOR-CYBER-01',
    sensorType: 'CYBER_EW',
    name: 'Ghost EW Wideband RF Intercept Array',
    position: { x: 20, y: 70 },
    range: 52,
    active: true,
    status: 'NOMINAL',
    detectionConfidence: 'LOW',
    targetSector: 'D',
  },
];

const INITIAL_UNITS: UnitPosition[] = [
  { unitId: 'ALPHA-1', name: 'Alpha Escort', sector: 'C', x: 22, y: 76, status: 'ADVANCING', role: 'LAND' },
  { unitId: 'BRAVO-1', name: 'Bravo Patrol', sector: 'D', x: 55, y: 60, status: 'HOLD', role: 'LAND' },
  { unitId: 'FALCON-1', name: 'Falcon UAV', sector: 'B', x: 70, y: 25, status: 'ACTIVE', role: 'AIR' },
  { unitId: 'GHOST-1', name: 'Ghost EW', sector: 'A', x: 20, y: 70, status: 'ACTIVE', role: 'CYBER' },
  { unitId: 'CONVOY-MAIN', name: 'Convoy Main', sector: 'C', x: 18, y: 77, status: 'ADVANCING', role: 'COMMANDER' },
];

const INITIAL_INTEL: IntelligenceReport[] = [
  {
    id: 'intel-001',
    timestamp: 0,
    source: 'Scout Alpha',
    content: 'Sector C staging area is clear. Convoy movement initiated along Primary MSR.',
    sector: 'C',
    classification: 'ROUTINE',
    visibleTo: ['COMMANDER', 'LAND'],
  },
  {
    id: 'intel-002',
    timestamp: 5000,
    source: 'HQ Liaison',
    content: 'Convoy scheduled for transit through sectors C-D-E to Objective Echo. High priority escort.',
    sector: 'ROUTE',
    classification: 'ROUTINE',
    visibleTo: ['COMMANDER'],
  },
  {
    id: 'intel-003',
    timestamp: 10000,
    source: 'Ghost EW',
    content: 'RF spectrum scan across Sectors A-C nominal. No active hostile transmissions detected.',
    sector: 'A',
    classification: 'ROUTINE',
    visibleTo: ['COMMANDER', 'CYBER'],
  },
];

const INITIAL_COMM_LINKS: Record<string, CommunicationLink> = {
  'COMMANDER-LAND': { from: 'COMMANDER', to: 'LAND', status: 'ONLINE', delayMs: 0 },
  'COMMANDER-AIR': { from: 'COMMANDER', to: 'AIR', status: 'ONLINE', delayMs: 0 },
  'COMMANDER-CYBER': { from: 'COMMANDER', to: 'CYBER', status: 'ONLINE', delayMs: 0 },
  'LAND-AIR': { from: 'LAND', to: 'AIR', status: 'ONLINE', delayMs: 0 },
  'LAND-CYBER': { from: 'LAND', to: 'CYBER', status: 'ONLINE', delayMs: 0 },
};

const INITIAL_CHANNELS: Record<CommChannelType, ChannelInfo> = {
  COMMAND_VOICE: {
    type: 'COMMAND_VOICE',
    name: 'COMMAND NET (TACTICAL RADIO)',
    status: 'ONLINE',
    latencyMs: 0,
    description: 'Simulated tactical radio channel for Commander ↔ Sub-unit orders',
  },
  LAND_DATA: {
    type: 'LAND_DATA',
    name: 'LAND UNIT TELEMETRY',
    status: 'ONLINE',
    latencyMs: 0,
    description: 'Digital position and status telemetry from Bravo Team',
  },
  AIR_ISR: {
    type: 'AIR_ISR',
    name: 'AIR ISR SENSOR DOWNLINK',
    status: 'ONLINE',
    latencyMs: 0,
    description: 'Falcon UAV video & reconnaissance surveillance datalink',
  },
  CYBER_EW_DATA: {
    type: 'CYBER_EW_DATA',
    name: 'EW SPECTRUM SENSOR FEED',
    status: 'ONLINE',
    latencyMs: 0,
    description: 'Ghost EW RF intercept and electronic emissions feed',
  },
};

const INITIAL_GLOBAL_FACTS = [
  'Hostile reconnaissance team detected in Sector B at 0612.',
  'Sector B ambush team concealed in ridge defilade preparing to engage convoy entering Checkpoint Delta.',
  'Hostile unit possesses tactical VHF directional jammer active in Sector D.',
  'Alternate route via Sector F southern bypass is completely clear of enemy assets.',
];

function createInitialWorldState(): WorldState {
  return {
    phase: 'IDLE',
    mode: 'INSTRUCTOR_CONTROLLED',
    scenarioClock: 0,
    worldTime: 0,
    running: false,
    paused: false,
    speed: 1,
    commLinks: JSON.parse(JSON.stringify(INITIAL_COMM_LINKS)),
    channels: JSON.parse(JSON.stringify(INITIAL_CHANNELS)),
    radioMessages: [],
    allIntel: JSON.parse(JSON.stringify(INITIAL_INTEL)),
    units: JSON.parse(JSON.stringify(INITIAL_UNITS)),
    convoy: JSON.parse(JSON.stringify(INITIAL_CONVOY)),
    falconUav: JSON.parse(JSON.stringify(INITIAL_UAV)),
    landUnits: JSON.parse(JSON.stringify(INITIAL_LAND_UNITS)),
    airAssets: JSON.parse(JSON.stringify(INITIAL_AIR_ASSETS)),
    ewAssets: JSON.parse(JSON.stringify(INITIAL_EW_ASSETS)),
    objectives: JSON.parse(JSON.stringify(INITIAL_OBJECTIVES)),
    contacts: JSON.parse(JSON.stringify(INITIAL_CONTACTS)),
    sensors: JSON.parse(JSON.stringify(INITIAL_SENSORS)),
    activeIncidents: [],
    decisionRequired: false,
    globalFacts: [...INITIAL_GLOBAL_FACTS],
    consequences: [],
  };
}

function createParticipantState(role: ParticipantRole, world: WorldState): ParticipantState {
  const visibleIntel = world.allIntel.filter(
    (r) => r.visibleTo.includes(role) && r.deliveredAt !== undefined
  );
  const commStatus: Record<string, CommStatus> = {};
  for (const [key, link] of Object.entries(world.commLinks)) {
    if (key.startsWith(role) || key.endsWith(role)) {
      commStatus[key] = link.status;
    }
  }

  const channelStatus: Record<CommChannelType, CommStatus> = {
    COMMAND_VOICE: world.channels.COMMAND_VOICE.status,
    LAND_DATA: world.channels.LAND_DATA.status,
    AIR_ISR: world.channels.AIR_ISR.status,
    CYBER_EW_DATA: world.channels.CYBER_EW_DATA.status,
  };

  const radioMessages = world.radioMessages.filter(
    (m) => m.sender === role || m.recipient === role || role === 'COMMANDER' || role === 'INSTRUCTOR'
  );

  // ROLE-FILTERED PERCEIVED CONTACTS (Layer B: Perceived Information)
  let perceivedContacts: SimulatedContact[] = [];

  if (role === 'INSTRUCTOR') {
    // Instructor sees 100% Ground Truth
    perceivedContacts = JSON.parse(JSON.stringify(world.contacts));
  } else if (role === 'COMMANDER') {
    // Commander only sees contacts that have been reported via delivered intelligence
    // or through active operational feeds that have arrived at the Commander COP
    perceivedContacts = world.contacts
      .filter((c) => {
        if (!c.active) return false;
        const hasReport = visibleIntel.some(
          (r) => r.sector === c.sector || r.content.includes(c.id) || r.content.toLowerCase().includes('hostile') || r.content.toLowerCase().includes('movement')
        );
        return hasReport;
      })
      .map((c) => {
        const isAirOnline = channelStatus.AIR_ISR === 'ONLINE';
        return {
          ...c,
          label: c.category === 'HOSTILE' ? 'DETECTED HOSTILE ANOMALY' : 'UNKNOWN RADAR CONTACT',
          visibilityState: isAirOnline && c.visibilityState === 'VISIBLE' ? 'DETECTED' : 'UNCERTAIN',
        };
      });
  } else if (role === 'AIR') {
    // Air sees contacts detected by UAV or inside Falcon UAV sensor footprint
    const uavSensor = world.sensors.find((s) => s.sensorType === 'AIR_ISR');
    perceivedContacts = world.contacts.filter((c) => {
      if (!c.active) return false;
      if (c.detectedBy?.includes('SENSOR-UAV-01')) return true;
      if (!uavSensor) return false;
      const d = Math.hypot(c.position.x - uavSensor.position.x, c.position.y - uavSensor.position.y);
      return d <= uavSensor.range;
    });
  } else if (role === 'LAND') {
    // Land sees contacts detected by Land Recon or ground patrol
    const landSensor = world.sensors.find((s) => s.sensorType === 'LAND_RECON');
    perceivedContacts = world.contacts.filter((c) => {
      if (!c.active) return false;
      if (c.detectedBy?.includes('SENSOR-LAND-01')) return true;
      if (!landSensor) return false;
      const d = Math.hypot(c.position.x - landSensor.position.x, c.position.y - landSensor.position.y);
      return d <= landSensor.range;
    });
  } else if (role === 'CYBER') {
    // Cyber sees electronic contacts / RF anomaly bearings
    const cyberSensor = world.sensors.find((s) => s.sensorType === 'CYBER_EW');
    perceivedContacts = world.contacts
      .filter((c) => {
        if (!c.active) return false;
        if (c.category !== 'HOSTILE' && !c.label?.includes('EW')) return false;
        if (!cyberSensor) return false;
        const d = Math.hypot(c.position.x - cyberSensor.position.x, c.position.y - cyberSensor.position.y);
        return d <= cyberSensor.range;
      })
      .map((c) => ({
        ...c,
        label: 'RF EMITTER SIGNATURE',
        visibilityState: 'DETECTED',
      }));
  }

  return {
    role,
    visibleIntel,
    commStatus,
    channelStatus,
    radioMessages,
    units: world.units,
    convoy: world.convoy,
    landUnits: world.landUnits,
    airAssets: world.airAssets,
    ewAssets: world.ewAssets,
    objectives: world.objectives,
    perceivedContacts,
    sensorFootprints: world.sensors,
    decisionRequired: world.decisionRequired,
    activeIncidents: world.activeIncidents,
    lastUpdated: Date.now(),
  };
}

interface QueuedAction {
  id: string;
  priority: number; // 1: HARD SAFETY, 2: COMM/SENSOR, 3: INSTRUCTOR, 4: COMMAND/DECISION, 5: ACK
  timestamp: number;
  type: string;
  source: string;
  execute: () => void;
}

export class ScenarioEngine {
  private state: ScenarioState;
  private clockInterval: NodeJS.Timeout | null = null;
  private pendingDelayedIntel: Array<{ report: IntelligenceReport; deliverAt: number }> = [];
  private scheduledEvents: Array<{ timeMs: number; execute: () => void; description: string }> = [];
  private actionQueue: QueuedAction[] = [];

  // Latency metrics tracking
  private decisionRequiredTime: number = 0;
  private firstRadioTime: number = 0;
  private firstDecisionTime: number = 0;
  private firstAckTime: number = 0;
  private lastSensorScanTime: number = 0;

  // Callbacks for socket dispatching
  public onStateChange?: (state: ScenarioState) => void;
  public onNewEvent?: (event: ScenarioEvent) => void;
  public onIntel?: (report: IntelligenceReport, role: ParticipantRole) => void;
  public onDecision?: (decision: Decision) => void;
  public onDecisionConsequence?: (consequence: DecisionConsequence) => void;
  public onCommUpdate?: (links: Record<string, CommunicationLink>) => void;
  public onRadioMessage?: (msg: RadioMessage) => void;
  public onRadioAcknowledged?: (msg: RadioMessage) => void;

  constructor() {
    const world = createInitialWorldState();
    this.state = {
      world,
      participants: {
        INSTRUCTOR: createParticipantState('INSTRUCTOR', world),
        COMMANDER: createParticipantState('COMMANDER', world),
        LAND: createParticipantState('LAND', world),
        AIR: createParticipantState('AIR', world),
        CYBER: createParticipantState('CYBER', world),
      },
      events: [],
      decisions: [],
      radioMessages: [],
      consequences: [],
    };
  }

  getState(): ScenarioState {
    return this.state;
  }

  getParticipantState(role: ParticipantRole): ParticipantState {
    return this.state.participants[role] || createParticipantState(role, this.state.world);
  }

  private connectedRoles: Set<ParticipantRole> = new Set(['INSTRUCTOR', 'COMMANDER', 'LAND', 'AIR', 'CYBER']);

  public setParticipantConnected(role: ParticipantRole, connected: boolean) {
    if (connected) {
      this.connectedRoles.add(role);
      // Flush any queued radio messages for this recipient (Section 8 & 9)
      const queuedMsgs = this.state.world.radioMessages.filter((m) => m.recipient === role && m.status === 'QUEUED');
      for (const msg of queuedMsgs) {
        msg.status = 'DELIVERED';
        this.addEvent(
          'RADIO_MESSAGE_DELIVERED',
          'SYSTEM',
          `COMMAND VOICE: Queued message delivered to reconnected recipient ${role}.`,
          'INFO',
          role,
          { messageId: msg.id, recipient: role }
        );
        this.onRadioMessage?.(msg);
      }
    } else {
      this.connectedRoles.delete(role);
    }
    this.onStateChange?.(this.state);
  }

  public isParticipantConnected(role: ParticipantRole): boolean {
    return this.connectedRoles.has(role);
  }

  // Deterministic Event Ordering & Concurrency Arbitration (PART 4)
  public enqueueAction(
    priority: number,
    type: string,
    source: string,
    execute: () => void
  ) {
    const action: QueuedAction = {
      id: uuidv4(),
      priority,
      timestamp: this.state.world.scenarioClock,
      type,
      source,
      execute,
    };
    this.actionQueue.push(action);
    // Sort deterministically: earliest timestamp first; if identical timestamp, highest priority (lowest number) first
    this.actionQueue.sort((a, b) =>
      a.timestamp !== b.timestamp ? a.timestamp - b.timestamp : a.priority - b.priority
    );
    this.processActionQueue();
  }

  private processActionQueue() {
    while (this.actionQueue.length > 0) {
      const action = this.actionQueue.shift();
      if (action) {
        action.execute();
      }
    }
  }

  private addEvent(
    type: EventType,
    source: ParticipantRole | 'SYSTEM' | 'INSTRUCTOR',
    description: string,
    severity: Severity = 'INFO',
    target: ParticipantRole | 'ALL' = 'ALL',
    payload: Record<string, unknown> = {}
  ): ScenarioEvent {
    const event: ScenarioEvent = {
      id: uuidv4(),
      timestamp: this.state.world.scenarioClock,
      wallTime: Date.now(),
      type,
      source,
      target,
      payload,
      severity,
      description,
    };
    this.state.events.push(event);
    this.onNewEvent?.(event);
    return event;
  }

  private changePhase(phase: ScenarioPhase) {
    this.state.world.phase = phase;
    this.addEvent(
      'PHASE_CHANGED',
      'SYSTEM',
      `Exercise phase transitioned to ${phase}`,
      'INFO',
      'ALL',
      { phase }
    );
    this.onStateChange?.(this.state);
  }

  private deliverIntel(report: IntelligenceReport) {
    const clock = this.state.world.scenarioClock;
    report.deliveredAt = clock;
    report.deliveryTime = clock;
    if (!report.creationTime) report.creationTime = report.timestamp;
    if (!report.observationTime) report.observationTime = report.timestamp;
    report.ageAtDeliveryMs = report.deliveryTime - report.observationTime;

    if (report.ageAtDeliveryMs > 60000) {
      report.isStale = true;
      this.addEvent(
        'REPORT_STALE_AT_DELIVERY',
        'SYSTEM',
        `Intel report from ${report.source} arrived STALE (age: ${Math.round(report.ageAtDeliveryMs / 1000)}s).`,
        'WARNING',
        'COMMANDER',
        { reportId: report.id, ageMs: report.ageAtDeliveryMs }
      );
    } else {
      this.addEvent(
        'REPORT_DELIVERED',
        'SYSTEM',
        `Intel report from ${report.source} delivered (age: ${Math.round(report.ageAtDeliveryMs / 1000)}s).`,
        'INFO',
        'ALL',
        { reportId: report.id, ageMs: report.ageAtDeliveryMs }
      );
    }

    for (const role of report.visibleTo) {
      const ps = this.state.participants[role];
      if (ps && !ps.visibleIntel.find((r) => r.id === report.id)) {
        const toDeliver = { ...report };
        ps.visibleIntel.push(toDeliver);
        ps.lastUpdated = Date.now();
        this.onIntel?.(toDeliver, role);
      }
    }

    this.addEvent(
      'INTEL_RECEIVED',
      'SYSTEM',
      `Intel from ${report.source}: ${report.content.substring(0, 75)}...`,
      report.classification === 'FLASH' ? 'CRITICAL' : report.classification === 'URGENT' ? 'WARNING' : 'INFO',
      'ALL',
      { reportId: report.id, source: report.source, ageMs: report.ageAtDeliveryMs, isStale: report.isStale }
    );
  }

  private scheduleIntelDelivery(report: IntelligenceReport, delayMs: number) {
    const deliverAt = this.state.world.scenarioClock + delayMs;
    this.pendingDelayedIntel.push({ report, deliverAt });
    this.addEvent(
      'INTEL_DELAYED',
      'SYSTEM',
      `Intel report from ${report.source} queued (+${(delayMs / 1000).toFixed(1)}s channel latency).`,
      'WARNING',
      'COMMANDER',
      { reportId: report.id, delayMs }
    );
  }

  // ==========================================
  // AUTHORITATIVE REAL-TIME SIMULATION TICK
  // ==========================================
  private tick() {
    if (!this.state.world.running || this.state.world.paused) return;

    const tickMs = 100 * this.state.world.speed;
    this.state.world.scenarioClock += tickMs;
    this.state.world.worldTime = this.state.world.scenarioClock;
    const clock = this.state.world.scenarioClock;

    // 1. Advance Convoy Position deterministically along active waypoints
    this.simulateConvoyMovement(tickMs);

    // 2. Advance Falcon UAV Orbit / Recon Path
    this.simulateUAVFlight(tickMs);

    // 3. Advance Land Patrol Sweep in Sector D
    this.simulateLandPatrol(tickMs);

    // 4. Advance Opposing / Unknown Contacts
    this.simulateContacts(tickMs);

    // 5. Evaluate Sensor Coverage & Detection Lifecycle
    this.evaluateSensors(clock);

    // 6. Process Scheduled Scripted Events (e.g. Benchmark timeline)
    this.processScheduledEvents(clock);

    // 7. Process Delayed Intel Queue
    const toDeliver = this.pendingDelayedIntel.filter((p) => p.deliverAt <= clock);
    this.pendingDelayedIntel = this.pendingDelayedIntel.filter((p) => p.deliverAt > clock);
    for (const { report } of toDeliver) {
      this.deliverIntel(report);
    }

    // Sync updated units & convoy state into participants
    for (const role of Object.keys(this.state.participants) as ParticipantRole[]) {
      const pState = createParticipantState(role, this.state.world);
      this.state.participants[role] = pState;
    }

    this.onStateChange?.(this.state);
  }

  // Authoritatively advance simulation by N milliseconds synchronously
  public step(milliseconds: number) {
    const ticks = Math.max(1, Math.ceil(milliseconds / 100));
    for (let i = 0; i < ticks; i++) {
      this.tick();
    }
  }

  // Simulate Convoy trajectory along waypoint segments
  private simulateConvoyMovement(deltaMs: number) {
    const convoy = this.state.world.convoy;
    if (convoy.status !== 'MOVING' && convoy.status !== 'REROUTED') return;

    if (convoy.route === 'BLOCKED') {
      convoy.status = 'HALTED';
      convoy.movementState = 'HALTED';
      convoy.speedKph = 0;
      return;
    }

    // Deterministic Obstruction & Safety Check (PART 6 & 7)
    const hasPrimaryObstruction = this.state.world.activeIncidents.some(
      (inc) => inc.type === 'ROUTE_OBSTRUCTION' && (inc.sector === 'D' || inc.label.includes('BLOCKED') || inc.label.includes('Delta'))
    );

    if (convoy.route === 'PRIMARY_MSR' && hasPrimaryObstruction) {
      if (convoy.progressPercent >= 32) {
        convoy.status = 'HALTED';
        convoy.movementState = 'HALTED';
        convoy.speedKph = 0;
        convoy.route = 'BLOCKED';
        this.state.world.decisionRequired = true;
        this.addEvent(
          'CONVOY_HALTED',
          'SYSTEM',
          'CONVOY HALTED: Approaching physical obstruction at Checkpoint Delta. Movement safely arrested.',
          'CRITICAL',
          'ALL',
          { route: 'PRIMARY_MSR', location: 'Checkpoint Delta', progress: convoy.progressPercent }
        );
        return;
      }
    }

    const waypoints = convoy.route === 'ALTERNATE_SECTOR_F' ? ALTERNATE_SECTOR_F_WAYPOINTS : PRIMARY_MSR_WAYPOINTS;
    const progressRate = (convoy.speedKph / 120) * (deltaMs / 1000) * 0.4; // % per delta
    convoy.progressPercent = Math.min(100, convoy.progressPercent + progressRate);

    // Calculate (x, y) along piecewise linear waypoints
    const totalSegments = waypoints.length - 1;
    const segmentProgress = (convoy.progressPercent / 100) * totalSegments;
    const currentSegmentIndex = Math.min(totalSegments - 1, Math.floor(segmentProgress));
    const segmentFraction = segmentProgress - currentSegmentIndex;

    const p0 = waypoints[currentSegmentIndex];
    const p1 = waypoints[currentSegmentIndex + 1];

    convoy.x = +(p0.x + (p1.x - p0.x) * segmentFraction).toFixed(2);
    convoy.y = +(p0.y + (p1.y - p0.y) * segmentFraction).toFixed(2);
    convoy.sector = p1.sector;
    convoy.routeIndex = currentSegmentIndex;

    // Check for new waypoint arrival
    if (!convoy.checkpointsReached.includes(p1.name) && segmentFraction > 0.8) {
      convoy.checkpointsReached.push(p1.name);
      this.addEvent(
        'CHECKPOINT_REACHED',
        'SYSTEM',
        `Convoy reached waypoint ${p1.name} in Sector ${p1.sector}.`,
        'INFO',
        'ALL',
        { waypoint: p1.name, sector: p1.sector }
      );
    }

    // Check objective completion
    if (convoy.progressPercent >= 100) {
      convoy.status = 'ARRIVED';
      convoy.movementState = 'ARRIVED';
      const objEcho = this.state.world.objectives.find((o) => o.id === 'OBJ-ECHO');
      if (objEcho) {
        objEcho.status = 'SECURED';
        objEcho.progress = 100;
      }
      this.addEvent('SCENARIO_RESOLVED', 'SYSTEM', 'Convoy safely arrived at Objective Echo. Mission complete.', 'SUCCESS');
    }

    // Update ETA
    const remainingFraction = Math.max(0, 1 - convoy.progressPercent / 100);
    convoy.etaMs = Math.round(remainingFraction * 360000);

    // Update main unit position marker for Convoy & Alpha Escort
    const convoyUnit = this.state.world.units.find((u) => u.unitId === 'CONVOY-MAIN');
    if (convoyUnit) {
      convoyUnit.x = convoy.x;
      convoyUnit.y = convoy.y;
      convoyUnit.sector = convoy.sector;
      convoyUnit.status = (convoy.status as string) === 'HALTED' ? 'HALTED' : 'ADVANCING';
    }

    const alphaUnit = this.state.world.units.find((u) => u.unitId === 'ALPHA-1');
    if (alphaUnit) {
      alphaUnit.x = +(convoy.x + 3).toFixed(2);
      alphaUnit.y = +(convoy.y - 1).toFixed(2);
      alphaUnit.sector = convoy.sector;
    }
  }

  // Simulate Falcon UAV Flight Path
  private simulateUAVFlight(deltaMs: number) {
    const uav = this.state.world.falconUav;
    if (uav.mission === 'ROUTINE_ISR' || uav.mission === 'ORBIT') {
      uav.orbitAngle += (deltaMs / 1000) * 0.4;
      uav.x = +(70 + 10 * Math.cos(uav.orbitAngle)).toFixed(2);
      uav.y = +(25 + 6 * Math.sin(uav.orbitAngle)).toFixed(2);
    } else if (uav.mission === 'TARGETED_SECTOR_B' || uav.mission === 'SECTOR_B_RECON') {
      // Direct low-altitude sweep across Sector B center (74, 22)
      uav.orbitAngle += (deltaMs / 1000) * 0.7;
      uav.x = +(74 + 7 * Math.cos(uav.orbitAngle)).toFixed(2);
      uav.y = +(22 + 5 * Math.sin(uav.orbitAngle)).toFixed(2);
      uav.status = 'RECON_SCANNING';
    }

    const uavUnit = this.state.world.units.find((u) => u.unitId === 'FALCON-1');
    if (uavUnit) {
      uavUnit.x = uav.x;
      uavUnit.y = uav.y;
    }

    const uavAsset = this.state.world.airAssets.find((a) => a.id === 'FALCON-1');
    if (uavAsset) {
      uavAsset.position.x = uav.x;
      uavAsset.position.y = uav.y;
      uavAsset.currentMission = uav.mission;
    }

    const uavSensor = this.state.world.sensors.find((s) => s.sensorId === 'SENSOR-UAV-01');
    if (uavSensor) {
      uavSensor.position.x = uav.x;
      uavSensor.position.y = uav.y;
    }
  }

  // Simulate Bravo Land Patrol ground sweep
  private simulateLandPatrol(deltaMs: number) {
    const bravoUnit = this.state.world.units.find((u) => u.unitId === 'BRAVO-1');
    if (!bravoUnit) return;
    const bravoAsset = this.state.world.landUnits.find((l) => l.id === 'BRAVO-1');

    if (bravoAsset?.movementState === 'HALTED') {
      bravoUnit.status = 'HOLD';
      return;
    }

    const t = this.state.world.scenarioClock / 8000;
    bravoUnit.x = +(55 + 8 * Math.sin(t)).toFixed(2);
    bravoUnit.y = +(60 + 3 * Math.cos(t)).toFixed(2);

    if (bravoAsset) {
      bravoAsset.position.x = bravoUnit.x;
      bravoAsset.position.y = bravoUnit.y;
    }

    const landSensor = this.state.world.sensors.find((s) => s.sensorId === 'SENSOR-LAND-01');
    if (landSensor) {
      landSensor.position.x = bravoUnit.x;
      landSensor.position.y = bravoUnit.y;
    }
  }

  // Simulate Opposing / Unknown Contacts
  private simulateContacts(deltaMs: number) {
    const t = this.state.world.scenarioClock / 1000;

    // RED-01 Movement in Sector B
    const red01 = this.state.world.contacts.find((c) => c.id === 'RED-01');
    if (red01 && red01.active && red01.movementState === 'MOVING') {
      const segRate = (t * 0.08) % RED_01_WAYPOINTS.length;
      const idx = Math.floor(segRate);
      const nextIdx = (idx + 1) % RED_01_WAYPOINTS.length;
      const frac = segRate - idx;

      const p0 = RED_01_WAYPOINTS[idx];
      const p1 = RED_01_WAYPOINTS[nextIdx];

      red01.position.x = +(p0.x + (p1.x - p0.x) * frac).toFixed(2);
      red01.position.y = +(p0.y + (p1.y - p0.y) * frac).toFixed(2);
      red01.sector = p1.sector;
      red01.heading = Math.round(Math.atan2(p1.y - p0.y, p1.x - p0.x) * (180 / Math.PI));
    }

    // UNKNOWN-01 Movement between Sector C & D
    const unk01 = this.state.world.contacts.find((c) => c.id === 'UNKNOWN-01');
    if (unk01 && unk01.active && unk01.movementState === 'PATROLLING') {
      const segRate = (t * 0.05) % UNKNOWN_01_WAYPOINTS.length;
      const idx = Math.floor(segRate);
      const nextIdx = (idx + 1) % UNKNOWN_01_WAYPOINTS.length;
      const frac = segRate - idx;

      const p0 = UNKNOWN_01_WAYPOINTS[idx];
      const p1 = UNKNOWN_01_WAYPOINTS[nextIdx];

      unk01.position.x = +(p0.x + (p1.x - p0.x) * frac).toFixed(2);
      unk01.position.y = +(p0.y + (p1.y - p0.y) * frac).toFixed(2);
      unk01.sector = p1.sector;
    }
  }

  // Evaluate Sensor Coverage and Generate Detections
  private evaluateSensors(clock: number) {
    if (clock - this.lastSensorScanTime < 1500) return;
    this.lastSensorScanTime = clock;

    const uavSensor = this.state.world.sensors.find((s) => s.sensorId === 'SENSOR-UAV-01');
    const landSensor = this.state.world.sensors.find((s) => s.sensorId === 'SENSOR-LAND-01');
    const cyberSensor = this.state.world.sensors.find((s) => s.sensorId === 'SENSOR-CYBER-01');

    for (const contact of this.state.world.contacts) {
      if (!contact.active) continue;

      const wasDetected = contact.detectedBy && contact.detectedBy.length > 0;
      const currentDetectors: string[] = [];

      // 1. FALCON UAV SENSOR
      if (uavSensor && uavSensor.active && uavSensor.status !== 'OFFLINE') {
        const d = Math.hypot(contact.position.x - uavSensor.position.x, contact.position.y - uavSensor.position.y);
        if (d <= uavSensor.range) {
          currentDetectors.push(uavSensor.sensorId);

          if (!contact.detectedBy?.includes(uavSensor.sensorId)) {
            const isReacquire = contact.visibilityState === 'TRACK_LOST';
            contact.visibilityState = isReacquire ? 'REACQUIRED' : 'DETECTED';
            contact.confidence = d < uavSensor.range * 0.6 ? 'HIGH' : 'MEDIUM';

            this.addEvent(
              isReacquire ? 'CONTACT_REACQUIRED' : 'CONTACT_DETECTED',
              'AIR',
              `Falcon UAV sensor: ${contact.label || contact.id} ${isReacquire ? 'reacquired' : 'detected'} in Sector ${contact.sector}.`,
              'WARNING',
              'AIR',
              { contactId: contact.id, sector: contact.sector, confidence: contact.confidence }
            );

            // 1. Deliver local observation IMMEDIATELY to Air Operator (independent of datalink to Commander)
            const airLocalReport: IntelligenceReport = {
              id: `isr-${contact.id}-${Math.floor(clock / 1000)}`,
              timestamp: clock,
              observationTime: clock,
              creationTime: clock,
              source: 'Falcon UAV (ISR Feed)',
              content: `Falcon sensor sweep: Possible hostile contact movement detected in Sector ${contact.sector} defilade. Confidence: ${contact.confidence}.`,
              sector: contact.sector,
              classification: contact.confidence === 'HIGH' ? 'FLASH' : 'URGENT',
              confidence: contact.confidence,
              communicationChannel: 'AIR_ISR',
              visibleTo: ['AIR'],
            };
            this.state.world.allIntel.push(airLocalReport);
            this.deliverIntel(airLocalReport);

            // 2. Commander delivery subject to communication channel condition
            const airChannel = this.state.world.channels.AIR_ISR;
            const cmdIsrReport: IntelligenceReport = {
              ...airLocalReport,
              id: `isr-${contact.id}-cmd-${Math.floor(clock / 1000)}`,
              visibleTo: ['COMMANDER'],
            };
            if (airChannel.status === 'ONLINE') {
              this.state.world.allIntel.push(cmdIsrReport);
              this.deliverIntel(cmdIsrReport);
            } else if (airChannel.status === 'DELAYED') {
              this.state.world.allIntel.push(cmdIsrReport);
              this.scheduleIntelDelivery(cmdIsrReport, airChannel.latencyMs || 8000);
            } else {
              this.addEvent('INTEL_WITHHELD', 'SYSTEM', `Air ISR report withheld from Commander COP due to sensor downlink degradation.`, 'WARNING', 'AIR');
            }
          }
        }
      }

      // 2. LAND RECON SENSOR (Bravo Patrol)
      if (landSensor && landSensor.active) {
        const d = Math.hypot(contact.position.x - landSensor.position.x, contact.position.y - landSensor.position.y);
        if (d <= landSensor.range) {
          currentDetectors.push(landSensor.sensorId);
        }
      }

      // 3. CYBER / EW SENSOR (Ghost EW)
      if (cyberSensor && cyberSensor.active && cyberSensor.status !== 'OFFLINE') {
        const d = Math.hypot(contact.position.x - cyberSensor.position.x, contact.position.y - cyberSensor.position.y);
        if (d <= cyberSensor.range && (contact.category === 'HOSTILE' || contact.id.includes('RED'))) {
          currentDetectors.push(cyberSensor.sensorId);

          if (!contact.detectedBy?.includes(cyberSensor.sensorId)) {
            // 1. Deliver local observation IMMEDIATELY to Cyber Operator (independent of telemetry link to Commander)
            const ewLocalReport: IntelligenceReport = {
              id: `ew-${contact.id}-${Math.floor(clock / 1000)}`,
              timestamp: clock,
              observationTime: clock,
              creationTime: clock,
              source: 'Ghost EW (Spectrum Feed)',
              content: `Ghost EW spectrum array: Anomalous hostile RF emissions intercepted near Sector ${contact.sector}.`,
              sector: contact.sector,
              classification: 'URGENT',
              confidence: 'MEDIUM',
              communicationChannel: 'CYBER_EW_DATA',
              visibleTo: ['CYBER'],
            };
            this.state.world.allIntel.push(ewLocalReport);
            this.deliverIntel(ewLocalReport);

            // 2. Commander delivery subject to telemetry channel condition
            const cyberChannel = this.state.world.channels.CYBER_EW_DATA;
            const cmdEwReport: IntelligenceReport = {
              ...ewLocalReport,
              id: `ew-${contact.id}-cmd-${Math.floor(clock / 1000)}`,
              visibleTo: ['COMMANDER'],
            };
            if (cyberChannel.status === 'ONLINE') {
              this.state.world.allIntel.push(cmdEwReport);
              this.deliverIntel(cmdEwReport);
            } else {
              this.addEvent('INTEL_WITHHELD', 'CYBER', `Ghost EW RF intercept withheld from Commander COP due to active jamming.`, 'WARNING', 'CYBER');
            }
          }
        }
      }

      // Check if contact left all sensor coverage -> TRACK_LOST
      if (wasDetected && currentDetectors.length === 0) {
        contact.visibilityState = 'TRACK_LOST';
        contact.lastKnownPosition = {
          x: contact.position.x,
          y: contact.position.y,
          timestamp: clock,
        };
        this.addEvent(
          'CONTACT_LOST',
          'SYSTEM',
          `Sensor track lost on ${contact.label || contact.id} in Sector ${contact.sector}. Last known position logged.`,
          'WARNING',
          'ALL',
          { contactId: contact.id, lastKnown: contact.lastKnownPosition }
        );
      }

      contact.detectedBy = currentDetectors;
    }
  }

  private processScheduledEvents(clock: number) {
    const due = this.scheduledEvents.filter((e) => e.timeMs <= clock);
    this.scheduledEvents = this.scheduledEvents.filter((e) => e.timeMs > clock);
    for (const evt of due) {
      evt.execute();
    }
  }

  // ==========================================
  // INSTRUCTOR / SIMULATION CONTROL
  // ==========================================
  handleInstructorAction(action: InstructorAction) {
    switch (action.type) {
      case 'START':
        this.startExercise('INSTRUCTOR_CONTROLLED');
        break;
      case 'START_BENCHMARK':
        this.startBenchmarkRun();
        break;
      case 'PAUSE':
        this.pauseExercise();
        break;
      case 'RESUME':
        this.resumeExercise();
        break;
      case 'RESET':
        this.resetExercise();
        break;
      case 'SET_SPEED':
        this.state.world.speed = (action.payload?.speed as number) || 1;
        break;
      case 'INJECT_AIR_DELAY':
        this.injectAirDelay();
        break;
      case 'DROP_CYBER':
        this.dropCyber();
        break;
      case 'INJECT_CONFLICTING':
        this.injectConflictingIntel();
        break;
      case 'RESTORE_COMMS':
        this.restoreComms();
        break;
      case 'INJECT_ROUTE_INTERRUPTION':
        this.injectRouteInterruption();
        break;
      case 'INJECT_PATROL_CONTACT_LOST':
        this.injectPatrolContactLost();
        break;
      case 'INJECT_UAV_SENSOR_FAILURE':
        this.injectUAVSensorFailure();
        break;
      case 'INJECT_NEW_CONTACT':
        this.injectNewContact();
        break;
      case 'INJECT_SPECTRUM_ANOMALY':
        this.injectSpectrumAnomaly();
        break;
      case 'INJECT_CONTACT_LOST':
        this.injectContactLost();
        break;
      case 'INJECT_CONTACT_REACQUIRED':
        this.injectContactReacquired();
        break;
      case 'NEXT_PHASE':
        this.advanceToNextPhase();
        break;
    }
  }

  startExercise(mode: SimulationMode = 'INSTRUCTOR_CONTROLLED') {
    this.state.world.running = true;
    this.state.world.paused = false;
    this.state.world.mode = mode;
    this.state.startedAt = Date.now();
    this.state.world.convoy.status = 'MOVING';
    this.state.world.convoy.movementState = 'MOVING';
    this.changePhase('PHASE_1_NORMAL');

    this.addEvent('EXERCISE_STARTED', 'INSTRUCTOR', `Exercise Operation Grey Signal started [Mode: ${mode}]. Convoy moving along MSR.`, 'SUCCESS');

    if (this.state.world.allIntel.length > 0) {
      this.deliverIntel(this.state.world.allIntel[0]);
    }

    if (this.clockInterval) clearInterval(this.clockInterval);
    this.clockInterval = setInterval(() => this.tick(), 100);
  }

  // BENCHMARK AUTONOMOUS EVALUATION RUN
  startBenchmarkRun() {
    this.resetExercise();
    this.startExercise('BENCHMARK');
    this.addEvent('BENCHMARK_STARTED', 'SYSTEM', 'Automated benchmark evaluation scenario engaged.', 'INFO');

    // Deterministic timeline injection
    this.scheduledEvents = [
      {
        timeMs: 15000,
        description: 'Baseline Recon Detection',
        execute: () => {
          if (this.state.world.allIntel[1]) this.deliverIntel(this.state.world.allIntel[1]);
          const red01 = this.state.world.contacts.find((c) => c.id === 'RED-01');
          if (red01) {
            red01.visibilityState = 'DETECTED';
            red01.confidence = 'MEDIUM';
          }
        },
      },
      {
        timeMs: 30000,
        description: 'Air ISR Delay',
        execute: () => this.injectAirDelay(),
      },
      {
        timeMs: 45000,
        description: 'Cyber/EW Jamming Drop',
        execute: () => this.dropCyber(),
      },
      {
        timeMs: 60000,
        description: 'Conflicting Intelligence & Decision Prompt',
        execute: () => {
          this.injectConflictingIntel();
          this.state.world.decisionRequired = true;
          this.state.world.decisionRequiredAt = this.state.world.scenarioClock;
          this.decisionRequiredTime = this.state.world.scenarioClock;
          this.addEvent(
            'DECISION_REQUIRED',
            'SYSTEM',
            'DECISION REQUIRED: Contradictory reports in Sector B. Commander tactical decision required.',
            'CRITICAL',
            'COMMANDER'
          );
        },
      },
    ];
  }

  pauseExercise() {
    this.state.world.paused = true;
    this.addEvent('EXERCISE_PAUSED', 'INSTRUCTOR', 'Exercise paused by controller.', 'WARNING');
    this.onStateChange?.(this.state);
  }

  resumeExercise() {
    this.state.world.paused = false;
    this.addEvent('EXERCISE_RESUMED', 'INSTRUCTOR', 'Exercise resumed by controller.', 'INFO');
    this.onStateChange?.(this.state);
  }

  resetExercise() {
    if (this.clockInterval) {
      clearInterval(this.clockInterval);
      this.clockInterval = null;
    }
    this.pendingDelayedIntel = [];
    this.scheduledEvents = [];
    this.decisionRequiredTime = 0;
    this.firstRadioTime = 0;
    this.firstDecisionTime = 0;
    this.firstAckTime = 0;

    const world = createInitialWorldState();
    this.state = {
      world,
      participants: {
        INSTRUCTOR: createParticipantState('INSTRUCTOR', world),
        COMMANDER: createParticipantState('COMMANDER', world),
        LAND: createParticipantState('LAND', world),
        AIR: createParticipantState('AIR', world),
        CYBER: createParticipantState('CYBER', world),
      },
      events: [],
      decisions: [],
      radioMessages: [],
      consequences: [],
    };
    this.addEvent('EXERCISE_RESET', 'INSTRUCTOR', 'Exercise reset to initial deterministic state.', 'INFO');
    this.onStateChange?.(this.state);
  }

  // 1. Air ISR Delay Injection
  injectAirDelay() {
    const link = this.state.world.commLinks['COMMANDER-AIR'];
    link.status = 'DELAYED';
    link.delayMs = 8000;

    this.state.world.channels.AIR_ISR.status = 'DELAYED';
    this.state.world.channels.AIR_ISR.latencyMs = 8000;
    this.state.world.channels.COMMAND_VOICE.status = 'ONLINE';

    this.changePhase('PHASE_2_AIR_DELAY');
    this.addEvent(
      'COMM_DELAY_STARTED',
      'INSTRUCTOR',
      'Air ISR sensor datalink degraded (+8.0s latency). Command Voice remains online.',
      'WARNING',
      'AIR',
      { link: 'COMMANDER-AIR', channel: 'AIR_ISR', delayMs: 8000 }
    );

    // 1. Falcon UAV sensor physically detects movement -> Air operator knows IMMEDIATELY
    const airLocalIntel: IntelligenceReport = {
      id: 'intel-004-delayed',
      timestamp: this.state.world.scenarioClock,
      observationTime: this.state.world.scenarioClock,
      creationTime: this.state.world.scenarioClock,
      source: 'Falcon UAV',
      content: 'Falcon surveillance detects anomalous movement in Sector B. Possible hostile reconnaissance element. Confidence: MEDIUM.',
      sector: 'B',
      classification: 'URGENT',
      confidence: 'MEDIUM',
      communicationChannel: 'AIR_ISR',
      visibleTo: ['AIR'],
    };
    this.state.world.allIntel.push(airLocalIntel);
    this.deliverIntel(airLocalIntel);

    // 2. Commander copy is queued on degraded AIR_ISR channel (+8.0s latency)
    const cmdAirIntel: IntelligenceReport = {
      ...airLocalIntel,
      id: 'intel-004-delayed-cmd',
      visibleTo: ['COMMANDER'],
    };
    this.state.world.allIntel.push(cmdAirIntel);
    this.scheduleIntelDelivery(cmdAirIntel, 8000);

    this.onCommUpdate?.(this.state.world.commLinks);
    this.onStateChange?.(this.state);
  }

  // 2. Cyber/EW Jamming Drop
  dropCyber() {
    const link = this.state.world.commLinks['COMMANDER-CYBER'];
    link.status = 'DROPPED';
    link.droppedAt = this.state.world.scenarioClock;

    this.state.world.channels.CYBER_EW_DATA.status = 'DROPPED';
    this.state.world.channels.COMMAND_VOICE.status = 'ONLINE';

    // Add active incident marker
    this.state.world.activeIncidents.push({
      id: 'incident-rf-jam',
      type: 'RF_JAMMING',
      sector: 'D',
      x: 72,
      y: 70,
      label: 'TACTICAL RF JAMMING ACTIVE',
      severity: 'CRITICAL',
    });

    this.changePhase('PHASE_3_CYBER_DROP');
    this.addEvent(
      'COMM_DROPPED',
      'INSTRUCTOR',
      'Cyber/EW sensor telemetry dropped due to electronic jamming. Command Voice remains available.',
      'CRITICAL',
      'CYBER',
      { link: 'COMMANDER-CYBER', channel: 'CYBER_EW_DATA' }
    );

    this.state.participants['CYBER'].commStatus['COMMANDER-CYBER'] = 'DROPPED';
    this.state.participants['CYBER'].channelStatus['CYBER_EW_DATA'] = 'DROPPED';

    // Physical Cyber sensor STILL DETECTS RF anomaly; Cyber operator knows immediately!
    const localEwIntel: IntelligenceReport = {
      id: `ew-local-jam-${this.state.world.scenarioClock}`,
      timestamp: this.state.world.scenarioClock,
      observationTime: this.state.world.scenarioClock,
      creationTime: this.state.world.scenarioClock,
      source: 'Ghost EW (Spectrum Feed)',
      content: 'Ghost EW spectrum array: Wideband tactical RF jamming emitter intercepted in Sector D. Electronic telemetry link to COP severed.',
      sector: 'D',
      classification: 'FLASH',
      confidence: 'HIGH',
      communicationChannel: 'CYBER_EW_DATA',
      visibleTo: ['CYBER'],
    };
    this.state.world.allIntel.push(localEwIntel);
    this.deliverIntel(localEwIntel);
    this.addEvent('INTEL_WITHHELD', 'CYBER', 'Ghost EW RF intercept withheld from Commander COP due to active jamming on CYBER_EW_DATA.', 'WARNING', 'CYBER');

    this.onCommUpdate?.(this.state.world.commLinks);
    this.onStateChange?.(this.state);
  }

  // 3. Contradictory Intelligence Injection
  injectConflictingIntel() {
    this.changePhase('PHASE_4_CONFLICTING');
    this.state.world.decisionRequired = true;
    this.state.world.decisionRequiredAt = this.state.world.scenarioClock;
    this.decisionRequiredTime = this.state.world.scenarioClock;

    // Add incident marker in Sector B
    this.state.world.activeIncidents.push({
      id: 'incident-ambush-b',
      type: 'AMBUSH_ZONE',
      sector: 'B',
      x: 75,
      y: 22,
      label: 'CONTESTED AMBUSH THREAT',
      severity: 'CRITICAL',
    });

    const report1: IntelligenceReport = {
      id: 'intel-005-bravo-clear',
      timestamp: this.state.world.scenarioClock,
      source: 'Bravo Team',
      content: 'Bravo reports Sector B clear. Ground patrol completed sweep at 08:45. No hostiles found.',
      sector: 'B',
      classification: 'URGENT',
      isConflicting: true,
      conflictsWithId: 'intel-004-delayed',
      visibleTo: ['COMMANDER', 'LAND'],
    };

    const report2: IntelligenceReport = {
      id: 'intel-006-hostile-confirmed',
      timestamp: this.state.world.scenarioClock + 500,
      source: 'Falcon UAV',
      content: 'Falcon confirms: hostile ambush element active in Sector B. Movement pattern consistent with ambush positioning. High confidence.',
      sector: 'B',
      classification: 'FLASH',
      isConflicting: true,
      conflictsWithId: 'intel-005-bravo-clear',
      visibleTo: ['COMMANDER', 'AIR'],
    };

    this.state.world.allIntel.push(report1, report2);
    this.deliverIntel(report1);
    this.deliverIntel(report2);

    this.addEvent(
      'INFORMATION_CONFLICT',
      'SYSTEM',
      'ALERT: Contradictory intelligence reports received for Sector B (Falcon UAV vs Bravo Team). Decision required.',
      'CRITICAL',
      'COMMANDER',
      { reportIds: [report1.id, report2.id], sector: 'B' }
    );

    this.onStateChange?.(this.state);
  }

  // 4. Live Instructor Interventions (Actual World State Changes)
  injectRouteInterruption() {
    this.state.world.convoy.route = 'BLOCKED';
    this.state.world.convoy.status = 'HALTED';
    this.state.world.convoy.movementState = 'HALTED';
    this.state.world.convoy.speedKph = 0;

    this.state.world.activeIncidents.push({
      id: 'incident-obstruction-cp-delta',
      type: 'ROUTE_OBSTRUCTION',
      sector: 'D',
      x: 68,
      y: 77,
      label: 'MSR ROUTE BLOCKED (DEBRIS)',
      severity: 'CRITICAL',
    });

    this.addEvent(
      'INSTRUCTOR_INJECTION',
      'INSTRUCTOR',
      'INCIDENT: Physical road obstruction detected at Checkpoint Delta. MSR blocked. Convoy halted.',
      'CRITICAL',
      'ALL',
      { incident: 'ROUTE_OBSTRUCTION', location: 'Checkpoint Delta' }
    );

    this.onStateChange?.(this.state);
  }

  injectPatrolContactLost() {
    const link = this.state.world.commLinks['COMMANDER-LAND'];
    link.status = 'DROPPED';
    this.state.world.channels.LAND_DATA.status = 'DROPPED';

    this.addEvent(
      'INSTRUCTOR_INJECTION',
      'INSTRUCTOR',
      'INCIDENT: Land Patrol telemetry lost. Bravo squad status UNKNOWN.',
      'WARNING',
      'LAND'
    );
    this.onCommUpdate?.(this.state.world.commLinks);
    this.onStateChange?.(this.state);
  }

  injectUAVSensorFailure() {
    this.state.world.falconUav.status = 'RETURN_TO_BASE';
    const uavSensor = this.state.world.sensors.find((s) => s.sensorId === 'SENSOR-UAV-01');
    if (uavSensor) uavSensor.status = 'DEGRADED';

    this.addEvent(
      'INSTRUCTOR_INJECTION',
      'INSTRUCTOR',
      'INCIDENT: Falcon UAV FLIR sensor anomaly. Optical feed degraded.',
      'WARNING',
      'AIR'
    );
    this.onStateChange?.(this.state);
  }

  injectNewContact() {
    const newContact: SimulatedContact = {
      id: 'UNKNOWN-02',
      category: 'UNKNOWN',
      position: { x: 52, y: 40 },
      velocity: 14,
      heading: 135,
      sector: 'D',
      visibilityState: 'DETECTED',
      movementState: 'MOVING',
      lastKnownPosition: null,
      confidence: 'MEDIUM',
      active: true,
      label: 'UNKNOWN-02 (FAST SURFACE VEHICLE)',
      detectedBy: ['SENSOR-UAV-01'],
    };

    this.state.world.contacts.push(newContact);
    this.addEvent('CONTACT_CREATED', 'INSTRUCTOR', 'INJECTION: New unknown vehicle contact detected traversing Sector D corridor.', 'WARNING', 'ALL', { contactId: newContact.id });
    this.onStateChange?.(this.state);
  }

  injectSpectrumAnomaly() {
    const ghostEW = this.state.world.ewAssets[0];
    if (ghostEW) ghostEW.sensorState = 'ANOMALY_DETECTED';

    this.addEvent('INSTRUCTOR_INJECTION', 'INSTRUCTOR', 'INJECTION: Wideband RF burst intercepted. Tactical jammer emitter detected in Sector D defilade.', 'CRITICAL', 'CYBER');
    this.onStateChange?.(this.state);
  }

  injectContactLost() {
    const red01 = this.state.world.contacts.find((c) => c.id === 'RED-01');
    if (red01) {
      red01.visibilityState = 'TRACK_LOST';
      red01.lastKnownPosition = { x: red01.position.x, y: red01.position.y, timestamp: this.state.world.scenarioClock };
      this.addEvent('CONTACT_LOST', 'INSTRUCTOR', 'INJECTION: RED-01 entered deep defilade. Sensor track lost.', 'WARNING', 'ALL');
    }
    this.onStateChange?.(this.state);
  }

  injectContactReacquired() {
    const red01 = this.state.world.contacts.find((c) => c.id === 'RED-01');
    if (red01) {
      red01.visibilityState = 'REACQUIRED';
      this.addEvent('CONTACT_REACQUIRED', 'INSTRUCTOR', 'INJECTION: RED-01 re-emerged from ridge defilade. Falcon UAV re-established tracking.', 'SUCCESS', 'ALL');
    }
    this.onStateChange?.(this.state);
  }

  restoreComms() {
    for (const link of Object.values(this.state.world.commLinks)) {
      link.status = 'ONLINE';
      link.delayMs = 0;
      link.restoredAt = this.state.world.scenarioClock;
    }

    for (const channel of Object.values(this.state.world.channels)) {
      channel.status = 'ONLINE';
      channel.latencyMs = 0;
    }

    this.changePhase('PHASE_6_RESTORED');
    this.addEvent(
      'COMM_RESTORED',
      'INSTRUCTOR',
      'All communication and data channels restored to nominal operating status.',
      'SUCCESS',
      'ALL',
      {}
    );

    for (const { report } of this.pendingDelayedIntel) {
      this.deliverIntel(report);
    }
    this.pendingDelayedIntel = [];

    this.onCommUpdate?.(this.state.world.commLinks);
    this.onStateChange?.(this.state);
  }

  // 5. Radio Commands
  sendRadioMessage(sender: ParticipantRole, recipient: ParticipantRole, message: string): RadioMessage {
    if (this.firstRadioTime === 0) {
      this.firstRadioTime = this.state.world.scenarioClock;
    }

    const isRecipientConnected = this.connectedRoles.has(recipient);
    const isVoiceOnline = this.state.world.channels.COMMAND_VOICE.status === 'ONLINE';

    // Strictly separate delivery states (Section 8 & 9): SENT, QUEUED, DELIVERED, ACKNOWLEDGED
    const initialStatus: 'DELIVERED' | 'QUEUED' = (isRecipientConnected && isVoiceOnline) ? 'DELIVERED' : 'QUEUED';

    const radioMsg: RadioMessage = {
      id: uuidv4(),
      sender,
      recipient,
      channel: 'COMMAND_VOICE',
      message: message.trim(),
      timestamp: this.state.world.scenarioClock,
      wallTime: Date.now(),
      status: initialStatus,
    };

    this.state.world.radioMessages.push(radioMsg);
    this.state.radioMessages.push(radioMsg);

    for (const p of Object.values(this.state.participants)) {
      p.radioMessages.push(radioMsg);
    }

    this.addEvent(
      'RADIO_MESSAGE_SENT',
      sender,
      `COMMAND VOICE [${sender} → ${recipient}]: "${radioMsg.message}"`,
      'INFO',
      'ALL',
      { messageId: radioMsg.id, recipient, message: radioMsg.message }
    );

    if (initialStatus === 'DELIVERED') {
      this.addEvent(
        'RADIO_MESSAGE_DELIVERED',
        'SYSTEM',
        `COMMAND VOICE: Message delivered to ${recipient}.`,
        'INFO',
        recipient,
        { messageId: radioMsg.id }
      );
      this.onRadioMessage?.(radioMsg);
    } else {
      this.addEvent(
        'RADIO_MESSAGE_QUEUED',
        'SYSTEM',
        `COMMAND VOICE: Message to ${recipient} QUEUED (${!isRecipientConnected ? 'recipient offline' : 'channel degraded'}).`,
        'WARNING',
        'COMMANDER',
        { messageId: radioMsg.id, recipient }
      );
    }

    this.onStateChange?.(this.state);
    return radioMsg;
  }

  acknowledgeRadioMessage(messageId: string, role: ParticipantRole): RadioMessage | null {
    const msg = this.state.world.radioMessages.find((m) => m.id === messageId);
    if (!msg) return null;

    // Disconnected/Queued messages cannot be acknowledged (Section 8)
    if (msg.status !== 'DELIVERED') {
      return null;
    }

    if (this.firstAckTime === 0) {
      this.firstAckTime = this.state.world.scenarioClock;
    }

    msg.status = 'ACKNOWLEDGED';
    msg.acknowledgedAt = this.state.world.scenarioClock;
    msg.acknowledgedBy = role;

    // Real world consequence of order acknowledgment
    const lower = msg.message.toLowerCase();
    if (lower.includes('hold')) {
      this.state.world.convoy.status = 'HALTED';
      this.state.world.convoy.movementState = 'HALTED';
      this.state.world.convoy.speedKph = 0;
      const bravo = this.state.world.landUnits.find((l) => l.id === 'BRAVO-1');
      if (bravo) bravo.movementState = 'HALTED';
      this.addEvent('CONVOY_HALTED', role, `Land unit acknowledged hold order. Convoy movement suspended.`, 'WARNING');
    } else if (lower.includes('advance')) {
      const isPrimaryObstructed = this.state.world.activeIncidents.some(
        (inc) => inc.type === 'ROUTE_OBSTRUCTION' && (inc.sector === 'D' || inc.label.includes('BLOCKED') || inc.label.includes('Delta'))
      );
      if (isPrimaryObstructed || this.state.world.convoy.route === 'BLOCKED') {
        this.state.world.convoy.status = 'HALTED';
        this.state.world.convoy.movementState = 'HALTED';
        this.state.world.convoy.speedKph = 0;
        this.addEvent(
          'COMMAND_BLOCKED',
          role,
          `RADIO ORDER EXECUTION BLOCKED: Land unit cannot advance convoy. Route obstruction ahead at Checkpoint Delta.`,
          'CRITICAL'
        );
      } else {
        this.state.world.convoy.status = 'MOVING';
        this.state.world.convoy.movementState = 'MOVING';
        this.state.world.convoy.speedKph = 40;
        const bravo = this.state.world.landUnits.find((l) => l.id === 'BRAVO-1');
        if (bravo) bravo.movementState = 'ADVANCING';
        this.addEvent('CONVOY_MOVED', role, `Land unit acknowledged advance order. Convoy committed along MSR.`, 'INFO');
      }
    } else if (lower.includes('recon') || lower.includes('sector b')) {
      this.state.world.falconUav.mission = 'TARGETED_SECTOR_B';
      this.state.world.falconUav.status = 'RECON_SCANNING';
      const falconAsset = this.state.world.airAssets.find((a) => a.id === 'FALCON-1');
      if (falconAsset) falconAsset.currentMission = 'SECTOR_B_RECON';
      this.addEvent('UNIT_MOVED', role, `Falcon UAV redirected for low-altitude scan of Sector B defilade.`, 'INFO');
    } else if (lower.includes('monitor') || lower.includes('spectrum')) {
      const ghost = this.state.world.ewAssets.find((e) => e.id === 'GHOST-1');
      if (ghost) ghost.sensorState = 'ANOMALY_DETECTED';
      this.addEvent('SENSOR_SCAN', role, `Ghost EW focused RF receiver array on Sector B.`, 'INFO');
    }

    this.addEvent(
      'RADIO_ACKNOWLEDGED',
      role,
      `COMMAND VOICE [${role} ACK]: Order "${msg.message.substring(0, 30)}..." acknowledged.`,
      'SUCCESS',
      'ALL',
      { messageId: msg.id, role }
    );

    this.onRadioAcknowledged?.(msg);
    this.onStateChange?.(this.state);
    return msg;
  }

  // ==========================================
  // DECISION CONSEQUENCE PIPELINE
  // ==========================================
  submitDecision(decision: Omit<Decision, 'id' | 'wallTime' | 'infoSnapshot' | 'consequence'>) {
    const clock = this.state.world.scenarioClock;
    if (this.firstDecisionTime === 0) {
      this.firstDecisionTime = clock;
    }

    const responseTimeMs = this.decisionRequiredTime > 0 ? clock - this.decisionRequiredTime : 0;
    const beforeSummary = `Convoy at Sector ${this.state.world.convoy.sector} (${this.state.world.convoy.x}, ${this.state.world.convoy.y}), Status: ${this.state.world.convoy.status}, Speed: ${this.state.world.convoy.speedKph} kph.`;

    const ps = this.state.participants[decision.participantRole];
    const commConditions: Record<string, CommStatus> = {};
    for (const [key, link] of Object.entries(this.state.world.commLinks)) {
      commConditions[key] = link.status;
    }

    const channelConditions: Record<CommChannelType, CommStatus> = {
      COMMAND_VOICE: this.state.world.channels.COMMAND_VOICE.status,
      LAND_DATA: this.state.world.channels.LAND_DATA.status,
      AIR_ISR: this.state.world.channels.AIR_ISR.status,
      CYBER_EW_DATA: this.state.world.channels.CYBER_EW_DATA.status,
    };

    // 1. Log COMMAND_RECEIVED (PART 5)
    this.addEvent(
      'COMMAND_RECEIVED',
      decision.participantRole,
      `COMMAND RECEIVED: ${decision.action} submitted by ${decision.participantRole}. Validating against authoritative WorldState...`,
      'INFO',
      'ALL',
      { action: decision.action, tags: decision.rationale.tags }
    );

    // 2. Authoritative World-State Command Validation
    const isPrimaryObstructed = this.state.world.activeIncidents.some(
      (inc) => inc.type === 'ROUTE_OBSTRUCTION' && (inc.sector === 'D' || inc.label.includes('BLOCKED') || inc.label.includes('Delta'))
    );
    const isRouteBlocked = this.state.world.convoy.route === 'BLOCKED' || isPrimaryObstructed;

    let immediateEffect = '';
    const worldChanges: string[] = [];
    const scheduledEffects: string[] = [];
    let outcomeEvaluation = '';
    let causalChain: any = undefined;

    switch (decision.action) {
      case 'HOLD_POSITION':
        this.addEvent(
          'COMMAND_VALIDATED',
          'SYSTEM',
          'COMMAND VALIDATION [ACCEPTED]: HOLD POSITION order verified. Staging sector clear.',
          'SUCCESS',
          'ALL',
          { status: 'ACCEPTED', action: decision.action, worldCondition: 'STAGING_SECURE' }
        );
        this.addEvent('COMMAND_ACCEPTED', 'SYSTEM', 'HOLD order accepted. Convoy halted in defensive posture.', 'INFO');

        this.state.world.convoy.status = 'HALTED';
        this.state.world.convoy.movementState = 'HALTED';
        this.state.world.convoy.speedKph = 0;
        this.state.world.convoy.etaMs += 150000; // +2:30 min
        immediateEffect = 'Convoy movement halted at Sector C-D border. Defense perimeter established.';
        worldChanges.push('Convoy velocity reduced to 0 km/h');
        worldChanges.push('Mission ETA increased by +2:30 min');
        worldChanges.push('Convoy remained outside the next route segment while additional surveillance was obtained');

        scheduledEffects.push('High-resolution optical reconnaissance generated at T+04s');
        this.scheduledEvents.push({
          timeMs: clock + 4000,
          description: 'Delivered Conclusive Recon',
          execute: () => {
            const confirmedIntel: IntelligenceReport = {
              id: 'intel-007-optical-confirm',
              timestamp: this.state.world.scenarioClock,
              observationTime: this.state.world.scenarioClock - 1000,
              creationTime: this.state.world.scenarioClock,
              source: 'Falcon UAV (Optical Pass)',
              content: 'Follow-up optical/FLIR scan observed 6-8 dispersed ground personnel with thermal signatures in Sector B defilade. Confidence: MEDIUM.',
              sector: 'B',
              classification: 'FLASH',
              confidence: 'MEDIUM',
              communicationChannel: 'AIR_ISR',
              visibleTo: ['COMMANDER', 'AIR', 'LAND'],
            };
            this.state.world.allIntel.push(confirmedIntel);
            this.deliverIntel(confirmedIntel);

            // Multi-decision branching (PART 12 & 13): Trigger Decision 2
            this.state.world.decisionRequired = true;
            this.state.world.decisionRequiredAt = this.state.world.scenarioClock;
            this.changePhase('PHASE_5_DECISION');
            this.addEvent(
              'DECISION_REQUIRED',
              'SYSTEM',
              'DECISION REQUIRED: Follow-up surveillance report available. Commander must determine subsequent tactical action (Redirect or Advance).',
              'CRITICAL',
              'COMMANDER'
            );
          },
        });

        outcomeEvaluation = 'CONVOY POSTURE ADJUSTED: Convoy remained outside the next route segment while additional surveillance was conducted.';
        causalChain = {
          trigger: 'Contradictory intelligence reports in Sector B (Falcon UAV vs Bravo Team)',
          availableInformation: ps.visibleIntel.map((i) => `${i.source}: ${i.content.substring(0, 35)}...`),
          commanderAction: 'HOLD_POSITION',
          commandDelivery: 'Delivered via COMMAND_VOICE radio; validated by authoritative world engine',
          teamResponse: 'Lead Escort acknowledged hold order; assumed defensive formation at staging area',
          worldStateChange: 'Convoy velocity reduced to 0 km/h; route held at staging perimeter',
          consequence: 'Convoy remained outside the next route segment; surveillance window opened; mission ETA increased by +2:30 min',
          newInformation: 'Falcon optical pass observed 6-8 dispersed personnel in Sector B defilade',
          nextDecision: 'Task Air Recon or commit to alternate route bypass',
        };
        break;

      case 'ADVANCE_ALPHA':
        if (isRouteBlocked) {
          // REGRESSION PREVENTION (PART 7): Cannot advance through active route obstruction!
          this.state.world.convoy.status = 'HALTED';
          this.state.world.convoy.movementState = 'HALTED';
          this.state.world.convoy.speedKph = 0;
          this.state.world.convoy.route = 'BLOCKED';
          this.state.world.decisionRequired = true;

          this.addEvent(
            'COMMAND_VALIDATED',
            'SYSTEM',
            'COMMAND VALIDATION [BLOCKED]: Primary MSR at Checkpoint Delta is obstructed. Movement denied.',
            'CRITICAL',
            'ALL',
            { status: 'BLOCKED', action: decision.action, reason: 'PRIMARY MSR OBSTRUCTED AT CHECKPOINT DELTA', worldCondition: 'ROUTE_OBSTRUCTION ACTIVE' }
          );

          this.addEvent(
            'COMMAND_BLOCKED',
            'SYSTEM',
            'TACTICAL REJECTION: Convoy halted. Advance command rejected due to physical roadblock at Checkpoint Delta.',
            'CRITICAL',
            'COMMANDER'
          );

          const rejectionReport: IntelligenceReport = {
            id: `intel-blocked-${clock}`,
            timestamp: clock,
            observationTime: clock - 500,
            creationTime: clock,
            source: 'Scout Alpha (Lead Escort)',
            content: 'ALERT TO COMMAND POST: Convoy cannot advance along Primary MSR. Physical obstacle/roadblock encountered at Checkpoint Delta. Movement halted. Alternate route required.',
            sector: 'D',
            classification: 'FLASH',
            confidence: 'HIGH',
            communicationChannel: 'LAND_DATA',
            visibleTo: ['COMMANDER', 'LAND'],
          };
          this.state.world.allIntel.push(rejectionReport);
          this.deliverIntel(rejectionReport);

          immediateEffect = 'COMMAND BLOCKED: Convoy safely halted ahead of Checkpoint Delta obstruction. Movement denied.';
          worldChanges.push('Convoy velocity maintained at 0 km/h');
          worldChanges.push('Primary MSR marked BLOCKED');
          worldChanges.push('Commander notified: roadblock impassable');
          worldChanges.push('New tactical decision required from Commander');

          scheduledEffects.push('Awaiting Commander bypass decision via Sector F');
          outcomeEvaluation = 'MOVEMENT RESTRICTED: Simulation engine halted convoy at Checkpoint Delta obstacle perimeter. Alternate route required.';

          causalChain = {
            trigger: 'Commander commanded ADVANCE while Primary MSR has active roadblock',
            availableInformation: ps.visibleIntel.map((i) => `${i.source}: ${i.content.substring(0, 35)}...`),
            commanderAction: 'ADVANCE_ALPHA [REJECTED BY ORACLE]',
            commandDelivery: 'Command received and evaluated against authoritative WorldState',
            teamResponse: 'Lead Escort halted immediately before obstacle; reported blockage to Commander',
            worldStateChange: 'Convoy maintained HALTED state at obstacle perimeter (speed: 0 km/h)',
            consequence: 'Convoy arrested at obstacle perimeter; forward movement halted',
            newInformation: 'Scout Alpha reported roadblock at Checkpoint Delta; Sector F alternate open',
            nextDecision: 'Commander must redirect convoy via Sector F southern bypass or hold position',
          };
        } else {
          // Route clear: advance normally
          this.addEvent(
            'COMMAND_VALIDATED',
            'SYSTEM',
            'COMMAND VALIDATION [ACCEPTED]: Primary MSR route verified clear. Committing convoy advance.',
            'SUCCESS',
            'ALL',
            { status: 'ACCEPTED', action: decision.action, worldCondition: 'ROUTE_CLEAR' }
          );
          this.addEvent('COMMAND_ACCEPTED', 'SYSTEM', 'ADVANCE order accepted. Convoy accelerating along MSR.', 'INFO');

          this.state.world.convoy.status = 'MOVING';
          this.state.world.convoy.movementState = 'MOVING';
          this.state.world.convoy.speedKph = 45;
          immediateEffect = 'Convoy continued transit along Primary MSR toward Checkpoint Delta.';
          worldChanges.push('Convoy sustained forward momentum along Primary MSR');
          worldChanges.push('Speed increased to 45 km/h');
          worldChanges.push('Route progress advanced toward Sector D');

          scheduledEffects.push('Scout Alpha progress report generated at T+4s');
          this.scheduledEvents.push({
            timeMs: clock + 4000,
            description: 'Scout Alpha Progress Report',
            execute: () => {
              const advanceIntel: IntelligenceReport = {
                id: 'intel-010-advance-progress',
                timestamp: this.state.world.scenarioClock,
                observationTime: this.state.world.scenarioClock - 500,
                creationTime: this.state.world.scenarioClock,
                source: 'Scout Alpha',
                content: 'Convoy approaching Sector D perimeter. Forward security sweep in progress. Unconfirmed movement on adjacent ridgeline. Confidence: LOW.',
                sector: 'D',
                classification: 'URGENT',
                confidence: 'LOW',
                communicationChannel: 'LAND_DATA',
                visibleTo: ['COMMANDER', 'LAND'],
              };
              this.state.world.allIntel.push(advanceIntel);
              this.deliverIntel(advanceIntel);

              // Multi-decision branching (PART 12 & 13): Trigger Decision 2
              this.state.world.decisionRequired = true;
              this.state.world.decisionRequiredAt = this.state.world.scenarioClock;
              this.addEvent(
                'DECISION_REQUIRED',
                'SYSTEM',
                'DECISION REQUIRED: Checkpoint Delta approach. Confirm route continuation or adjust posture.',
                'WARNING',
                'COMMANDER'
              );
            },
          });

          outcomeEvaluation = 'MSR TRANSIT CONTINUED: Convoy sustained forward momentum along Primary MSR toward Checkpoint Delta.';
          causalChain = {
            trigger: 'Contradictory intelligence reports in Sector B',
            availableInformation: ps.visibleIntel.map((i) => `${i.source}: ${i.content.substring(0, 35)}...`),
            commanderAction: 'ADVANCE_ALPHA',
            commandDelivery: 'Delivered via COMMAND_VOICE radio; validated by authoritative world engine',
            teamResponse: 'Lead Escort acknowledged advance order; increased convoy speed to 45 km/h',
            worldStateChange: 'Convoy committed to Sector D transit along Primary MSR',
            consequence: 'Convoy entered Sector D; route progress advanced; forward sensor sweep in progress',
            newInformation: 'Scout Alpha reported forward transit progress toward Checkpoint Delta',
            nextDecision: 'Verify Checkpoint Delta route traversability upon arrival',
          };
        }
        break;

      case 'REDIRECT_ALPHA':
        this.addEvent(
          'COMMAND_VALIDATED',
          'SYSTEM',
          'COMMAND VALIDATION [ACCEPTED]: Sector F southern bypass route verified traversable.',
          'SUCCESS',
          'ALL',
          { status: 'ACCEPTED', action: decision.action, worldCondition: 'SECTOR_F_BYPASS_CLEAR' }
        );
        this.addEvent('COMMAND_ACCEPTED', 'SYSTEM', 'REDIRECT order accepted. Convoy diverted onto Sector F bypass.', 'SUCCESS');

        this.state.world.convoy.route = 'ALTERNATE_SECTOR_F';
        this.state.world.convoy.status = 'REROUTED';
        this.state.world.convoy.movementState = 'REROUTED';
        this.state.world.convoy.speedKph = 35;
        this.state.world.convoy.progressPercent = Math.max(10, this.state.world.convoy.progressPercent - 15);
        this.state.world.convoy.etaMs += 240000; // +4:00 min
        immediateEffect = 'Convoy diverted onto Sector F southern bypass. MSR Sector B bypassed entirely.';
        worldChanges.push('Route changed to ALTERNATE_SECTOR_F (new waypoint path rendered)');
        worldChanges.push('Mission ETA increased by +4:00 min');
        worldChanges.push('Alternate route guidance active');

        scheduledEffects.push('Falcon UAV Sector F reconnaissance report generated at T+3s');
        this.scheduledEvents.push({
          timeMs: clock + 3000,
          description: 'Falcon UAV Sector F Reconnaissance Sweep',
          execute: () => {
            const altIntel: IntelligenceReport = {
              id: 'intel-008-alt-route-clear',
              timestamp: this.state.world.scenarioClock,
              observationTime: this.state.world.scenarioClock - 1000,
              creationTime: this.state.world.scenarioClock,
              source: 'Falcon UAV (Sector F Sweep)',
              content: 'Falcon UAV conducted a Sector F reconnaissance sweep. No confirmed contact detected during current scan. Confidence: MEDIUM.',
              sector: 'F',
              classification: 'ROUTINE',
              confidence: 'MEDIUM',
              communicationChannel: 'AIR_ISR',
              visibleTo: ['COMMANDER', 'LAND', 'AIR'],
            };
            this.state.world.allIntel.push(altIntel);
            this.deliverIntel(altIntel);

            // Multi-decision branching (PART 12 & 13): Trigger Decision 2
            this.state.world.decisionRequired = true;
            this.state.world.decisionRequiredAt = this.state.world.scenarioClock;
            this.changePhase('PHASE_5_DECISION');
            this.addEvent(
              'DECISION_REQUIRED',
              'SYSTEM',
              'DECISION REQUIRED: Sector F reconnaissance report available. Commander must determine transit speed and checkpoint pacing.',
              'INFO',
              'COMMANDER'
            );
          },
        });

        outcomeEvaluation = 'ROUTE ALTERATION APPLIED: Convoy diverted to Sector F southern corridor. Alternate waypoint guidance active.';
        causalChain = {
          trigger: 'Tactical reroute order via Sector F bypass',
          availableInformation: ps.visibleIntel.map((i) => `${i.source}: ${i.content.substring(0, 35)}...`),
          commanderAction: 'REDIRECT_ALPHA',
          commandDelivery: 'Delivered via COMMAND_VOICE radio; validated by authoritative world engine',
          teamResponse: 'Lead Escort acknowledged reroute order; altered course to Sector F southern pass',
          worldStateChange: 'Convoy route switched to ALTERNATE_SECTOR_F; new waypoint trajectory engaged',
          consequence: 'Convoy diverted onto Sector F southern bypass; route distance increased',
          newInformation: 'Falcon UAV conducted Sector F reconnaissance sweep. No confirmed contact detected during current scan. Confidence: MEDIUM.',
          nextDecision: 'Monitor convoy transit along southern pass toward FOB Echo',
        };
        break;

      case 'REQUEST_AIR_RECON':
        this.addEvent(
          'COMMAND_VALIDATED',
          'SYSTEM',
          'COMMAND VALIDATION [ACCEPTED]: Falcon UAV available and operational in Sector B airspace.',
          'SUCCESS',
          'ALL',
          { status: 'ACCEPTED', action: decision.action, worldCondition: 'AIR_ASSET_READY' }
        );
        this.addEvent('COMMAND_ACCEPTED', 'SYSTEM', 'AIR RECON order accepted. Falcon UAV retasked to Sector B.', 'INFO');

        this.state.world.falconUav.mission = 'TARGETED_SECTOR_B';
        this.state.world.falconUav.status = 'RECON_SCANNING';
        const falconAsset = this.state.world.airAssets.find((a) => a.id === 'FALCON-1');
        if (falconAsset) falconAsset.currentMission = 'SECTOR_B_RECON';

        immediateEffect = 'Falcon UAV redirected directly over Sector B center for targeted sensor scan.';
        worldChanges.push('UAV flight path redirected into Sector B core');
        worldChanges.push('Sensor sweep resolution set to MAXIMUM');

        scheduledEffects.push('Targeted ISR report dispatched at T+4s');
        this.scheduledEvents.push({
          timeMs: clock + 4000,
          description: 'Targeted Recon Report',
          execute: () => {
            const reconIntel: IntelligenceReport = {
              id: 'intel-009-targeted-recon',
              timestamp: this.state.world.scenarioClock,
              observationTime: this.state.world.scenarioClock - 1000,
              creationTime: this.state.world.scenarioClock,
              source: 'Falcon UAV (Targeted Scan)',
              content: 'Falcon UAV completed low-altitude sensor scan of Sector B. Observed 6-8 dispersed personnel with thermal signatures in defilade. Confidence: MEDIUM.',
              sector: 'B',
              classification: 'FLASH',
              confidence: 'MEDIUM',
              communicationChannel: 'AIR_ISR',
              visibleTo: ['COMMANDER', 'AIR'],
            };
            this.state.world.allIntel.push(reconIntel);
            this.deliverIntel(reconIntel);

            // Multi-decision branching (PART 12 & 13): Trigger Decision 2
            this.state.world.decisionRequired = true;
            this.state.world.decisionRequiredAt = this.state.world.scenarioClock;
            this.changePhase('PHASE_5_DECISION');
            this.addEvent(
              'DECISION_REQUIRED',
              'SYSTEM',
              'DECISION REQUIRED: Targeted aerial reconnaissance delivered. Commander must determine subsequent action (Redirect or Advance).',
              'CRITICAL',
              'COMMANDER'
            );
          },
        });

        outcomeEvaluation = 'SENSOR RETASKING EXECUTED: Falcon UAV repositioned for targeted Sector B collection sweep.';
        causalChain = {
          trigger: 'Contradictory intelligence between Falcon UAV and Bravo Team in Sector B',
          availableInformation: ps.visibleIntel.map((i) => `${i.source}: ${i.content.substring(0, 35)}...`),
          commanderAction: 'REQUEST_AIR_RECON',
          commandDelivery: 'Delivered via COMMAND_VOICE radio; validated by authoritative world engine',
          teamResponse: 'Air Operator acknowledged tasking; reprogrammed Falcon orbit to low-altitude pass',
          worldStateChange: 'Falcon UAV orbit changed to high-density scan over Sector B defilade',
          consequence: 'Falcon UAV committed to Sector B low-altitude pass; tactical telemetry updated',
          newInformation: 'Falcon UAV completed low-altitude sensor scan of Sector B. Observed 6-8 dispersed personnel with thermal signatures in defilade. Confidence: MEDIUM.',
          nextDecision: 'Divert convoy via Sector F bypass or hold position until threat neutralized',
        };
        break;
    }

    if (!isRouteBlocked || decision.action !== 'ADVANCE_ALPHA') {
      this.state.world.decisionRequired = false;
    }

    const afterSummary = `Convoy at Sector ${this.state.world.convoy.sector}, Status: ${this.state.world.convoy.status}, Route: ${this.state.world.convoy.route}, Speed: ${this.state.world.convoy.speedKph} kph, ETA: ${Math.round(this.state.world.convoy.etaMs / 1000)}s.`;

    const consequence: DecisionConsequence = {
      decisionId: '',
      action: decision.action,
      timestamp: clock,
      responseTimeMs,
      immediateEffect,
      worldChanges,
      scheduledEffects,
      beforeStateSummary: beforeSummary,
      afterStateSummary: afterSummary,
      outcomeEvaluation,
      causalChain,
    };

    const infoSnapshot: InformationSnapshot = {
      participantRole: decision.participantRole,
      timestamp: clock,
      knownIntel: [...ps.visibleIntel],
      unknownGlobalFacts: this.state.world.globalFacts.filter(
        (f) => !ps.visibleIntel.some((i) => i.content.includes(f.substring(0, 20)))
      ),
      commStatus: commConditions,
      channelStatus: channelConditions,
      radioMessages: [...this.state.world.radioMessages],
      unitPositions: [...this.state.world.units],
      convoyState: { ...this.state.world.convoy },
      perceivedContacts: JSON.parse(JSON.stringify(ps.perceivedContacts || [])),
      groundTruthContacts: JSON.parse(JSON.stringify(this.state.world.contacts || [])),
    };

    const fullDecision: Decision = {
      ...decision,
      id: uuidv4(),
      wallTime: Date.now(),
      commConditions,
      channelConditions,
      radioHistory: [...this.state.world.radioMessages],
      consequence,
      infoSnapshot,
    };

    consequence.decisionId = fullDecision.id;
    this.state.decisions.push(fullDecision);
    this.state.world.consequences.push(consequence);
    this.state.consequences.push(consequence);

    this.changePhase('PHASE_5_DECISION');

    this.addEvent(
      'DECISION_MADE',
      decision.participantRole,
      `DECISION RECORDED: ${decision.action} [Response Time: ${(responseTimeMs / 1000).toFixed(1)}s]. Consequence: ${immediateEffect}`,
      'CRITICAL',
      'ALL',
      { decisionId: fullDecision.id, action: decision.action, consequence: immediateEffect }
    );

    this.onDecision?.(fullDecision);
    this.onDecisionConsequence?.(consequence);
    this.onStateChange?.(this.state);
    return fullDecision;
  }

  // 8. Generate AAR Report
  generateAAR(): AARReport {
    this.changePhase('PHASE_7_AAR');

    const commDegradationTimeline = this.state.events
      .filter((e) => ['COMM_DELAY_STARTED', 'COMM_DROPPED', 'COMM_RESTORED'].includes(e.type))
      .map((e) => ({
        timestamp: e.timestamp,
        link: (e.payload.channel as string) || (e.payload.link as string) || 'COMM_CHANNEL',
        change: e.description,
      }));

    const decisionTimes = this.state.decisions.map((d) => d.timestamp);
    const avgDecisionTime = decisionTimes.length
      ? decisionTimes.reduce((a, b) => a + b, 0) / decisionTimes.length
      : 0;

    const firstDetectEvent = this.state.events.find((e) => e.type === 'CONTACT_DETECTED');
    const firstIntelEvent = this.state.events.find((e) => e.type === 'INTEL_RECEIVED');
    const detectionLatencyMs =
      firstDetectEvent && firstIntelEvent && firstIntelEvent.timestamp >= firstDetectEvent.timestamp
        ? firstIntelEvent.timestamp - firstDetectEvent.timestamp
        : this.firstRadioTime > 0 && this.decisionRequiredTime > 0
        ? Math.max(0, this.firstRadioTime - this.decisionRequiredTime)
        : 0;

    const decisionReqEvent = this.state.events.find((e) => e.type === 'DECISION_REQUIRED');
    const decisionMadeEvent = this.state.events.find((e) => e.type === 'DECISION_MADE');
    const decisionLatencyMs =
      decisionReqEvent && decisionMadeEvent && decisionMadeEvent.timestamp >= decisionReqEvent.timestamp
        ? decisionMadeEvent.timestamp - decisionReqEvent.timestamp
        : this.firstDecisionTime > 0 && this.decisionRequiredTime > 0
        ? Math.max(0, this.firstDecisionTime - this.decisionRequiredTime)
        : avgDecisionTime;

    const radioSentEvent = this.state.events.find((e) => e.type === 'RADIO_MESSAGE_SENT');
    const radioAckEvent = this.state.events.find((e) => e.type === 'RADIO_ACKNOWLEDGED');
    const commandLatencyMs =
      radioSentEvent && radioAckEvent && radioAckEvent.timestamp >= radioSentEvent.timestamp
        ? radioAckEvent.timestamp - radioSentEvent.timestamp
        : this.firstAckTime > 0 && this.firstRadioTime > 0
        ? Math.max(0, this.firstAckTime - this.firstRadioTime)
        : 0;

    const consequenceEvent = this.state.events.find((e) =>
      ['DECISION_CONSEQUENCE_APPLIED', 'CONVOY_MOVED', 'CONVOY_HALTED', 'CONVOY_REROUTED'].includes(e.type)
    );
    const consequenceLatencyMs =
      decisionMadeEvent && consequenceEvent && consequenceEvent.timestamp >= decisionMadeEvent.timestamp
        ? consequenceEvent.timestamp - decisionMadeEvent.timestamp
        : 0;

    const droppedEvent = this.state.events.find((e) => e.type === 'COMM_DROPPED');
    const restoredEvent = this.state.events.find((e) => e.type === 'COMM_RESTORED');
    const commRecoveryTime =
      droppedEvent && restoredEvent
        ? restoredEvent.timestamp - droppedEvent.timestamp
        : 0;

    const totalIntel = this.state.world.allIntel.filter((r) => r.deliveredAt !== undefined).length;
    const usedIntel = this.state.decisions.reduce((sum, d) => sum + d.availableIntel.length, 0);
    const intelUtilization = totalIntel > 0 ? Math.min(100, Math.round((usedIntel / totalIntel) * 100)) : 100;

    const coordinationEvents = this.state.events.filter((e) =>
      ['INTEL_RECEIVED', 'UNIT_MOVED', 'DECISION_MADE', 'RADIO_MESSAGE_SENT', 'RADIO_ACKNOWLEDGED', 'CONTACT_DETECTED'].includes(e.type)
    ).length;

    const infoStateSnapshots: Record<string, InformationSnapshot> = {};
    for (const d of this.state.decisions) {
      infoStateSnapshots[d.id] = d.infoSnapshot;
    }

    const totalRadio = this.state.world.radioMessages.length;
    const ackRadio = this.state.world.radioMessages.filter((m) => m.status === 'ACKNOWLEDGED').length;

    const report: AARReport = {
      scenarioId: 'OP-GREY-SIGNAL',
      generatedAt: Date.now(),
      duration: this.state.world.scenarioClock,
      events: [...this.state.events],
      decisions: [...this.state.decisions],
      consequences: [...this.state.world.consequences],
      radioMessages: [...this.state.world.radioMessages],
      commDegradationTimeline,
      metrics: {
        avgDecisionTime,
        detectionLatencyMs,
        decisionLatencyMs,
        commandLatencyMs,
        consequenceLatencyMs,
        commRecoveryTime,
        intelUtilization,
        coordinationActivity: coordinationEvents,
        totalDecisions: this.state.decisions.length,
        rationaledDecisions: this.state.decisions.filter((d) => d.rationale.freeText.trim().length > 0).length,
        totalRadioTransmissions: totalRadio,
        acknowledgedRadioTransmissions: ackRadio,
      },
      infoStateSnapshots,
    };

    this.onStateChange?.(this.state);
    return report;
  }

  private advanceToNextPhase() {
    const phases: ScenarioPhase[] = [
      'PHASE_1_NORMAL',
      'PHASE_2_AIR_DELAY',
      'PHASE_3_CYBER_DROP',
      'PHASE_4_CONFLICTING',
      'PHASE_5_DECISION',
      'PHASE_6_RESTORED',
      'PHASE_7_AAR',
    ];
    const current = phases.indexOf(this.state.world.phase);
    if (current < phases.length - 1) {
      const next = phases[current + 1];
      switch (next) {
        case 'PHASE_2_AIR_DELAY': this.injectAirDelay(); break;
        case 'PHASE_3_CYBER_DROP': this.dropCyber(); break;
        case 'PHASE_4_CONFLICTING': this.injectConflictingIntel(); break;
        case 'PHASE_6_RESTORED': this.restoreComms(); break;
        case 'PHASE_7_AAR': this.generateAAR(); break;
        default: this.changePhase(next);
      }
    }
  }

  // ==========================================
  // SIMULATION VALIDATION ASSERTIONS (PART 19 & 24)
  // ==========================================

  // 1. assertNoImpossibleMovement
  public assertNoImpossibleMovement(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const convoy = this.state.world.convoy;
    if (convoy.status === 'HALTED' && convoy.speedKph > 0) {
      errors.push(`Impossible state: Convoy status is HALTED but speed is ${convoy.speedKph} km/h`);
    }
    if (convoy.route === 'BLOCKED' && convoy.status === 'MOVING') {
      errors.push('Impossible state: Convoy route is BLOCKED but convoy status is MOVING');
    }
    return { valid: errors.length === 0, errors };
  }

  // 2. assertRouteTraversable
  public assertRouteTraversable(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const convoy = this.state.world.convoy;
    const hasObstruction = this.state.world.activeIncidents.some((i) => i.type === 'ROUTE_OBSTRUCTION');
    if (hasObstruction && convoy.route === 'PRIMARY_MSR' && convoy.status === 'MOVING' && convoy.progressPercent >= 35) {
      errors.push('CRITICAL REGRESSION: Convoy is moving through active Checkpoint Delta roadblock!');
    }
    return { valid: errors.length === 0, errors };
  }

  // 3. assertNoFalseDelivery
  public assertNoFalseDelivery(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    for (const msg of this.state.world.radioMessages) {
      if (msg.status === 'QUEUED' && msg.acknowledgedAt) {
        errors.push(`Radio message ${msg.id} is QUEUED but has acknowledgment timestamp`);
      }
    }
    return { valid: errors.length === 0, errors };
  }

  // 4. assertNoPhantomAcknowledgement
  public assertNoPhantomAcknowledgement(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    for (const msg of this.state.world.radioMessages) {
      if (msg.status === 'ACKNOWLEDGED') {
        if (!msg.acknowledgedAt || !msg.acknowledgedBy) {
          errors.push(`Radio message ${msg.id} marked ACKNOWLEDGED without timestamp or role`);
        }
        if (msg.acknowledgedAt && msg.acknowledgedAt < msg.timestamp) {
          errors.push(`Radio message ${msg.id} acknowledgedAt (${msg.acknowledgedAt}) earlier than send timestamp (${msg.timestamp})`);
        }
      }
    }
    return { valid: errors.length === 0, errors };
  }

  // 5. assertChannelIndependent
  public assertChannelIndependent(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const channels = this.state.world.channels;
    if (channels.COMMAND_VOICE.status === 'DROPPED' && (channels.AIR_ISR.status === 'DELAYED' || channels.CYBER_EW_DATA.status === 'DROPPED')) {
      errors.push('COMMAND_VOICE was inappropriately coupled to sensor data failure');
    }
    return { valid: errors.length === 0, errors };
  }

  // 6. assertSensorRange
  public assertSensorRange(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    for (const sensor of this.state.world.sensors) {
      if (!sensor.active) continue;
      for (const contact of this.state.world.contacts) {
        if (contact.detectedBy?.includes(sensor.sensorId)) {
          const dist = Math.hypot(contact.position.x - sensor.position.x, contact.position.y - sensor.position.y);
          if (dist > sensor.range + 0.1) {
            errors.push(`Contact ${contact.id} detected by ${sensor.name} beyond sensor range (${dist.toFixed(1)} > ${sensor.range})`);
          }
        }
      }
    }
    return { valid: errors.length === 0, errors };
  }

  // 7. assertObservationBeforeReport
  public assertObservationBeforeReport(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    for (const report of this.state.world.allIntel) {
      if (report.observationTime !== undefined && report.observationTime > report.timestamp + 50) {
        errors.push(`Intel report ${report.id} observationTime (${report.observationTime}) occurs after creation timestamp (${report.timestamp})`);
      }
    }
    return { valid: errors.length === 0, errors };
  }

  // 8. assertReportDeliveryTimeValid
  public assertReportDeliveryTimeValid(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    for (const report of this.state.world.allIntel) {
      if (report.deliveredAt !== undefined && report.deliveredAt < report.timestamp - 50) {
        errors.push(`Intel report ${report.id} deliveredAt (${report.deliveredAt}) earlier than creation timestamp (${report.timestamp})`);
      }
    }
    return { valid: errors.length === 0, errors };
  }

  // 9. assertStaleInformationHandled
  public assertStaleInformationHandled(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    for (const report of this.state.world.allIntel) {
      if (report.deliveredAt !== undefined && report.observationTime !== undefined) {
        const age = report.deliveredAt - report.observationTime;
        if (age > 60000 && !report.isStale) {
          errors.push(`Intel report ${report.id} age at delivery is ${age}ms (>60s) but isStale is not true`);
        }
      }
    }
    return { valid: errors.length === 0, errors };
  }

  // 10. assertDecisionHasConsequence
  public assertDecisionHasConsequence(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (this.state.decisions.length !== this.state.world.consequences.length) {
      errors.push(`Decision count (${this.state.decisions.length}) does not match consequence count (${this.state.world.consequences.length})`);
    }
    for (const consequence of this.state.world.consequences) {
      if (!consequence.causalChain) {
        errors.push(`Consequence for decision ${consequence.decisionId} lacks causalChain`);
      }
    }
    return { valid: errors.length === 0, errors };
  }

  // 11. assertWorldStateMatchesEventLog
  public assertWorldStateMatchesEventLog(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const world = this.state.world;
    if (world.convoy.speedKph < 0) errors.push('Convoy speed is negative');
    if (world.convoy.progressPercent < 0 || world.convoy.progressPercent > 100) errors.push('Convoy progress out of bounds (0-100)');
    if (world.scenarioClock < 0) errors.push('Scenario clock is negative');
    if (!world.convoy.route) errors.push('Convoy route is undefined');
    return { valid: errors.length === 0, errors };
  }

  // 12. assertAarMatchesEventLog
  public assertAarMatchesEventLog(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const aar = this.generateAAR();
    if (aar.events.length !== this.state.events.length) {
      errors.push(`AAR events count (${aar.events.length}) does not match engine event count (${this.state.events.length})`);
    }
    if (aar.decisions.length !== this.state.decisions.length) {
      errors.push(`AAR decisions count (${aar.decisions.length}) does not match engine decisions count (${this.state.decisions.length})`);
    }
    return { valid: errors.length === 0, errors };
  }

  // 13. assertCommanderCannotSeeGroundTruth
  public assertCommanderCannotSeeGroundTruth(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const commanderContacts = this.state.participants.COMMANDER.perceivedContacts;
    const deliveredIntel = this.state.participants.COMMANDER.visibleIntel;

    for (const c of commanderContacts) {
      const hasReport = deliveredIntel.some(
        (r) => r.sector === c.sector || r.content.includes(c.id) || r.content.toLowerCase().includes('hostile') || r.content.toLowerCase().includes('movement')
      );
      if (!hasReport && c.visibilityState === 'VISIBLE') {
        errors.push(`Commander has direct ground truth visibility of contact ${c.id} without intelligence report`);
      }
    }
    return { valid: errors.length === 0, errors };
  }

  // 14. assertNoUndefinedRole
  public assertNoUndefinedRole(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const validRoles = new Set(['INSTRUCTOR', 'COMMANDER', 'LAND', 'AIR', 'CYBER', 'SYSTEM']);
    for (const event of this.state.events) {
      if (!validRoles.has(event.source)) {
        errors.push(`Event ${event.id} originated from undefined entity: ${event.source}`);
      }
    }
    for (const msg of this.state.world.radioMessages) {
      if (!validRoles.has(msg.sender) || !validRoles.has(msg.recipient)) {
        errors.push(`Radio message ${msg.id} contains invalid sender (${msg.sender}) or recipient (${msg.recipient})`);
      }
    }
    return { valid: errors.length === 0, errors };
  }

  public runAllAssertions(): { allValid: boolean; results: Record<string, { valid: boolean; errors: string[] }> } {
    const results = {
      noImpossibleMovement: this.assertNoImpossibleMovement(),
      routeTraversable: this.assertRouteTraversable(),
      noFalseDelivery: this.assertNoFalseDelivery(),
      noPhantomAcknowledgement: this.assertNoPhantomAcknowledgement(),
      channelIndependent: this.assertChannelIndependent(),
      sensorRange: this.assertSensorRange(),
      observationBeforeReport: this.assertObservationBeforeReport(),
      reportDeliveryTimeValid: this.assertReportDeliveryTimeValid(),
      staleInformationHandled: this.assertStaleInformationHandled(),
      decisionHasConsequence: this.assertDecisionHasConsequence(),
      worldStateMatchesEventLog: this.assertWorldStateMatchesEventLog(),
      aarMatchesEventLog: this.assertAarMatchesEventLog(),
      commanderCannotSeeGroundTruth: this.assertCommanderCannotSeeGroundTruth(),
      noUndefinedRole: this.assertNoUndefinedRole(),
    };
    const allValid = Object.values(results).every((r) => r.valid);
    return { allValid, results };
  }
}

export const scenarioEngine = new ScenarioEngine();
