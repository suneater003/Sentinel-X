// SENTINEL-X Shared Types — Tactical Multi-Domain Communications & World Simulation

export type ParticipantRole = 'INSTRUCTOR' | 'COMMANDER' | 'LAND' | 'AIR' | 'CYBER';

export type CommStatus = 'ONLINE' | 'DELAYED' | 'DROPPED' | 'DEGRADED';

export type CommChannelType = 'COMMAND_VOICE' | 'LAND_DATA' | 'AIR_ISR' | 'CYBER_EW_DATA';

export type SimulationMode = 'INSTRUCTOR_CONTROLLED' | 'BENCHMARK';

export type ScenarioPhase =
  | 'IDLE'
  | 'PHASE_1_NORMAL'
  | 'PHASE_2_AIR_DELAY'
  | 'PHASE_3_CYBER_DROP'
  | 'PHASE_4_CONFLICTING'
  | 'PHASE_5_DECISION'
  | 'PHASE_6_RESTORED'
  | 'PHASE_7_AAR';

export type EventType =
  | 'EXERCISE_STARTED'
  | 'EXERCISE_PAUSED'
  | 'EXERCISE_RESUMED'
  | 'EXERCISE_RESET'
  | 'WORLD_TICK'
  | 'INTEL_RECEIVED'
  | 'INTEL_GENERATED'
  | 'INTEL_DELAYED'
  | 'INTEL_WITHHELD'
  | 'COMM_DELAY_STARTED'
  | 'COMM_DROPPED'
  | 'COMM_RESTORED'
  | 'COMM_DEGRADED'
  | 'CONFLICTING_REPORT'
  | 'INFORMATION_CONFLICT'
  | 'DECISION_REQUIRED'
  | 'DECISION_MADE'
  | 'RATIONALE_SUBMITTED'
  | 'DECISION_CONSEQUENCE_APPLIED'
  | 'CONVOY_STARTED'
  | 'CONVOY_MOVED'
  | 'CONVOY_HALTED'
  | 'CONVOY_REROUTED'
  | 'CHECKPOINT_REACHED'
  | 'INCIDENT_INJECTED'
  | 'INSTRUCTOR_INJECTION'
  | 'UNIT_MOVED'
  | 'UNIT_HALTED'
  | 'ROUTE_CHANGED'
  | 'CONTACT_CREATED'
  | 'CONTACT_MOVED'
  | 'CONTACT_DETECTED'
  | 'CONTACT_UNCERTAIN'
  | 'CONTACT_LOST'
  | 'CONTACT_REACQUIRED'
  | 'SENSOR_SCAN'
  | 'OBJECTIVE_UPDATED'
  | 'SCENARIO_RESOLVED'
  | 'PHASE_CHANGED'
  | 'PARTICIPANT_JOINED'
  | 'PARTICIPANT_LEFT'
  | 'RADIO_MESSAGE_SENT'
  | 'RADIO_MESSAGE_QUEUED'
  | 'RADIO_MESSAGE_DELIVERED'
  | 'RADIO_ACKNOWLEDGED'
  | 'REPORT_DELIVERED'
  | 'REPORT_STALE_AT_DELIVERY'
  | 'COMMAND_RECEIVED'
  | 'COMMAND_VALIDATED'
  | 'COMMAND_BLOCKED'
  | 'COMMAND_ACCEPTED'
  | 'BENCHMARK_STARTED'
  | 'BENCHMARK_COMPLETED'
  | 'SYSTEM';

export type Severity = 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';

export type DecisionAction =
  | 'HOLD_POSITION'
  | 'ADVANCE_ALPHA'
  | 'REDIRECT_ALPHA'
  | 'REQUEST_AIR_RECON';

export type RationaleTag =
  | 'STALE_INFORMATION'
  | 'CONFLICTING_REPORTS'
  | 'COMMUNICATION_LOSS'
  | 'TIME_PRESSURE'
  | 'THREAT_ASSESSMENT'
  | 'TEAM_RECOMMENDATION';

export interface Participant {
  id: string;
  role: ParticipantRole;
  connected: boolean;
  joinedAt: number;
  lastSeen: number;
  socketId?: string;
}

export interface CommunicationLink {
  from: ParticipantRole;
  to: ParticipantRole;
  status: CommStatus;
  delayMs: number;
  droppedAt?: number;
  restoredAt?: number;
}

export interface ChannelInfo {
  type: CommChannelType;
  name: string;
  status: CommStatus;
  latencyMs: number;
  description: string;
}

export interface RadioMessage {
  id: string;
  sender: ParticipantRole;
  recipient: ParticipantRole;
  channel: 'COMMAND_VOICE';
  message: string;
  timestamp: number; // scenario clock ms
  wallTime: number;
  status: 'SENT' | 'QUEUED' | 'DELIVERED' | 'ACKNOWLEDGED';
  acknowledgedAt?: number;
  acknowledgedBy?: ParticipantRole;
}

export interface IntelligenceReport {
  id: string;
  timestamp: number; // scenario clock ms when report created
  source: string;
  content: string;
  sector: string;
  classification: 'ROUTINE' | 'URGENT' | 'FLASH';
  isConflicting?: boolean;
  conflictsWithId?: string;
  visibleTo: ParticipantRole[];
  deliveredAt?: number; // actual delivery time (may differ from timestamp due to delay)
  // Enhanced temporal and semantic properties (PART 7, 10, 20):
  observationTime?: number;
  creationTime?: number;
  deliveryTime?: number;
  ageAtDeliveryMs?: number;
  isStale?: boolean;
  confidence?: 'LOW' | 'MEDIUM' | 'HIGH';
  communicationChannel?: CommChannelType;
  recipient?: ParticipantRole | 'ALL';
}

export interface UnitPosition {
  unitId: string;
  name: string;
  sector: string;
  x: number; // 0 - 100 relative map percentage
  y: number; // 0 - 100 relative map percentage
  status: 'ACTIVE' | 'HOLD' | 'ADVANCING' | 'HALTED' | 'REROUTED' | 'UNKNOWN';
  role: ParticipantRole;
}

export type ContactVisibilityState = 'VISIBLE' | 'DETECTED' | 'UNCERTAIN' | 'TRACK_LOST' | 'REACQUIRED';
export type ContactMovementState = 'MOVING' | 'HALTED' | 'PATROLLING' | 'UNKNOWN';
export type ContactCategory = 'HOSTILE' | 'UNKNOWN' | 'OPPOSING';
export type ContactConfidence = 'LOW' | 'MEDIUM' | 'HIGH';

export interface SimulatedContact {
  id: string; // e.g. RED-01, RED-02, UNKNOWN-01, UNKNOWN-02
  category: ContactCategory;
  position: { x: number; y: number };
  velocity: number;
  heading: number;
  sector: string;
  visibilityState: ContactVisibilityState;
  movementState: ContactMovementState;
  lastKnownPosition: { x: number; y: number; timestamp: number } | null;
  confidence: ContactConfidence;
  active: boolean;
  label?: string;
  detectedBy?: string[]; // list of sensor IDs that currently observe this contact
  firstDetectedAt?: number;
}

export interface SensorState {
  sensorId: string;
  sensorType: 'AIR_ISR' | 'LAND_RECON' | 'CYBER_EW';
  name: string;
  position: { x: number; y: number };
  range: number; // relative map % radius
  active: boolean;
  status: 'NOMINAL' | 'DEGRADED' | 'OFFLINE';
  detectionConfidence: ContactConfidence;
  targetSector?: string;
}

export interface LandUnitState {
  id: string;
  name: string;
  role: 'LAND';
  position: { x: number; y: number };
  movementState: 'PATROLLING' | 'HALTED' | 'ADVANCING' | 'OBSERVING';
  currentTask: string;
  currentSector: string;
  sensorRange: number;
}

export interface AirAssetState {
  id: string;
  name: string;
  position: { x: number; y: number };
  patrolRoute: string;
  routeIndex: number;
  movementState: 'ORBITING' | 'TRANSITING' | 'SCANNING' | 'RETURN_TO_BASE';
  currentMission: 'ROUTINE_ISR' | 'TARGETED_SECTOR_B' | 'ORBIT' | 'SECTOR_B_RECON';
  sensorState: 'ACTIVE' | 'DEGRADED' | 'OFFLINE';
  currentSector: string;
  sensorRange: number;
}

export interface EWAssetState {
  id: string;
  name: string;
  position: { x: number; y: number };
  status: 'ACTIVE' | 'DEGRADED' | 'JAMMED';
  sensorState: 'MONITORING' | 'ANOMALY_DETECTED' | 'ISOLATED';
  currentSector: string;
  sensorRange: number;
}

export interface ObjectiveState {
  id: string;
  name: string;
  position: { x: number; y: number };
  sector: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'SECURED' | 'BYPASSED';
  progress: number;
}

export interface ConvoyState {
  id: string;
  name: string;
  sector: string;
  x: number;
  y: number;
  route: 'PRIMARY_MSR' | 'ALTERNATE_SECTOR_F' | 'BLOCKED';
  routeIndex?: number;
  movementState?: 'MOVING' | 'HALTED' | 'REROUTED' | 'ARRIVED';
  status: 'MOVING' | 'HALTED' | 'REROUTED' | 'ARRIVED';
  speedKph: number;
  progressPercent: number; // 0 - 100
  etaMs: number; // Estimated milliseconds to destination
  assignedObjective?: string;
  checkpointsReached: string[];
}

export interface FalconUAVState {
  unitId: string;
  name: string;
  sector: string;
  x: number;
  y: number;
  mission: 'ROUTINE_ISR' | 'TARGETED_SECTOR_B' | 'ORBIT' | 'SECTOR_B_RECON';
  status: 'ACTIVE' | 'RECON_SCANNING' | 'RETURN_TO_BASE';
  orbitAngle: number;
  sensorRange?: number;
}

export interface ActiveIncident {
  id: string;
  type: 'AMBUSH_ZONE' | 'ROUTE_OBSTRUCTION' | 'RF_JAMMING' | 'CONTACT_LOST';
  sector: string;
  x: number;
  y: number;
  label: string;
  severity: Severity;
}

export interface ScenarioEvent {
  id: string;
  timestamp: number; // scenario clock ms
  wallTime: number; // real wall clock ms
  type: EventType;
  source: ParticipantRole | 'SYSTEM' | 'INSTRUCTOR';
  target?: ParticipantRole | 'ALL';
  payload: Record<string, unknown>;
  severity: Severity;
  description: string;
}

export interface Rationale {
  tags: RationaleTag[];
  freeText: string;
}

export interface DecisionCausalChain {
  trigger: string;
  availableInformation: string[];
  commanderAction: string;
  commandDelivery: string;
  teamResponse: string;
  worldStateChange: string;
  consequence: string;
  newInformation: string;
  nextDecision?: string;
}

export interface DecisionConsequence {
  decisionId: string;
  action: DecisionAction;
  timestamp: number;
  responseTimeMs: number;
  immediateEffect: string;
  worldChanges: string[];
  scheduledEffects: string[];
  beforeStateSummary: string;
  afterStateSummary: string;
  generatedIntel?: IntelligenceReport[];
  outcomeEvaluation: string;
  causalChain?: DecisionCausalChain;
}

export interface Decision {
  id: string;
  participantRole: ParticipantRole;
  timestamp: number; // scenario clock ms
  wallTime: number;
  action: DecisionAction;
  rationale: Rationale;
  availableIntel: string[]; // intel report IDs visible at decision time
  unavailableIntel: string[]; // intel report IDs NOT yet visible
  commConditions: Record<string, CommStatus>;
  channelConditions?: Record<CommChannelType, CommStatus>;
  unitPositions?: UnitPosition[];
  radioHistory?: RadioMessage[];
  consequence?: DecisionConsequence;
  infoSnapshot: InformationSnapshot;
}

export interface InformationSnapshot {
  participantRole: ParticipantRole;
  timestamp: number;
  knownIntel: IntelligenceReport[];
  unknownGlobalFacts: string[];
  commStatus: Record<string, CommStatus>;
  channelStatus?: Record<CommChannelType, CommStatus>;
  radioMessages?: RadioMessage[];
  unitPositions: UnitPosition[];
  convoyState?: ConvoyState;
  perceivedContacts?: SimulatedContact[];
  groundTruthContacts?: SimulatedContact[];
}

export interface WorldState {
  phase: ScenarioPhase;
  mode: SimulationMode;
  scenarioClock: number; // ms elapsed
  worldTime: number; // mirrors scenarioClock
  running: boolean;
  paused: boolean;
  speed: number; // 1x, 2x, 5x
  commLinks: Record<string, CommunicationLink>;
  channels: Record<CommChannelType, ChannelInfo>;
  radioMessages: RadioMessage[];
  allIntel: IntelligenceReport[];
  units: UnitPosition[];
  convoy: ConvoyState;
  falconUav: FalconUAVState;
  landUnits: LandUnitState[];
  airAssets: AirAssetState[];
  ewAssets: EWAssetState[];
  objectives: ObjectiveState[];
  contacts: SimulatedContact[];
  sensors: SensorState[];
  activeIncidents: ActiveIncident[];
  decisionRequired: boolean;
  decisionRequiredAt?: number;
  globalFacts: string[]; // ground truth facts
  consequences: DecisionConsequence[];
}

export interface ParticipantState {
  role: ParticipantRole;
  visibleIntel: IntelligenceReport[];
  commStatus: Record<string, CommStatus>;
  channelStatus: Record<CommChannelType, CommStatus>;
  radioMessages: RadioMessage[];
  units: UnitPosition[];
  convoy: ConvoyState;
  landUnits?: LandUnitState[];
  airAssets?: AirAssetState[];
  ewAssets?: EWAssetState[];
  objectives?: ObjectiveState[];
  perceivedContacts: SimulatedContact[]; // Role-specific filtered perceived contacts
  sensorFootprints?: SensorState[];
  decisionRequired: boolean;
  activeIncidents: ActiveIncident[];
  lastUpdated: number;
}

export interface ScenarioState {
  world: WorldState;
  participants: Record<ParticipantRole, ParticipantState>;
  events: ScenarioEvent[];
  decisions: Decision[];
  radioMessages: RadioMessage[];
  consequences: DecisionConsequence[];
  startedAt?: number;
  endedAt?: number;
}

export interface AARReport {
  scenarioId: string;
  generatedAt: number;
  duration: number;
  events: ScenarioEvent[];
  decisions: Decision[];
  consequences: DecisionConsequence[];
  radioMessages: RadioMessage[];
  commDegradationTimeline: Array<{
    timestamp: number;
    link: string;
    change: string;
  }>;
  metrics: {
    avgDecisionTime: number;
    detectionLatencyMs: number;
    decisionLatencyMs: number;
    commandLatencyMs: number;
    consequenceLatencyMs: number;
    commRecoveryTime: number;
    intelUtilization: number;
    coordinationActivity: number;
    totalDecisions: number;
    rationaledDecisions: number;
    totalRadioTransmissions: number;
    acknowledgedRadioTransmissions: number;
  };
  infoStateSnapshots: Record<string, InformationSnapshot>;
}

// Socket event payloads
export interface ServerToClientEvents {
  scenario_state: (state: ScenarioState) => void;
  participant_state: (state: ParticipantState) => void;
  new_event: (event: ScenarioEvent) => void;
  new_intel: (report: IntelligenceReport) => void;
  new_decision: (decision: Decision) => void;
  decision_consequence: (consequence: DecisionConsequence) => void;
  new_radio_message: (msg: RadioMessage) => void;
  radio_acknowledged: (msg: RadioMessage) => void;
  comm_update: (links: Record<string, CommunicationLink>) => void;
  phase_change: (phase: ScenarioPhase) => void;
  aar_ready: (report: AARReport) => void;
  error: (msg: string) => void;
}

export interface ClientToServerEvents {
  join: (role: ParticipantRole) => void;
  submit_decision: (decision: Omit<Decision, 'id' | 'wallTime' | 'infoSnapshot'>) => void;
  send_radio_message: (data: { recipient: ParticipantRole; message: string }) => void;
  acknowledge_radio_message: (data: { messageId: string }) => void;
  instructor_action: (action: InstructorAction) => void;
  request_state: () => void;
  request_aar: () => void;
}

export type InstructorActionType =
  | 'START'
  | 'START_BENCHMARK'
  | 'PAUSE'
  | 'RESUME'
  | 'RESET'
  | 'SET_SPEED'
  | 'INJECT_AIR_DELAY'
  | 'DROP_CYBER'
  | 'INJECT_CONFLICTING'
  | 'RESTORE_COMMS'
  | 'INJECT_ROUTE_INTERRUPTION'
  | 'INJECT_PATROL_CONTACT_LOST'
  | 'INJECT_UAV_SENSOR_FAILURE'
  | 'INJECT_NEW_CONTACT'
  | 'INJECT_SPECTRUM_ANOMALY'
  | 'INJECT_CONTACT_LOST'
  | 'INJECT_CONTACT_REACQUIRED'
  | 'INJECT_OBJECTIVE_CHANGE'
  | 'NEXT_PHASE';

export interface InstructorAction {
  type: InstructorActionType;
  payload?: Record<string, unknown>;
}
