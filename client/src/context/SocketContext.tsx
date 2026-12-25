import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import type {
  ScenarioState,
  ParticipantState,
  ScenarioEvent,
  IntelligenceReport,
  Decision,
  CommunicationLink,
  ScenarioPhase,
  AARReport,
  ParticipantRole,
  RadioMessage,
  ServerToClientEvents,
  ClientToServerEvents,
} from '@shared/types';

type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

interface SocketContextValue {
  socket: AppSocket | null;
  connected: boolean;
  scenarioState: ScenarioState | null;
  participantState: ParticipantState | null;
  events: ScenarioEvent[];
  intel: IntelligenceReport[];
  decisions: Decision[];
  radioMessages: RadioMessage[];
  commLinks: Record<string, CommunicationLink>;
  phase: ScenarioPhase;
  aarReport: AARReport | null;
  role: ParticipantRole | null;
  joinAs: (role: ParticipantRole) => void;
  sendRadioMessage: (recipient: ParticipantRole, message: string) => void;
  acknowledgeRadioMessage: (messageId: string) => void;
}

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  connected: false,
  scenarioState: null,
  participantState: null,
  events: [],
  intel: [],
  decisions: [],
  radioMessages: [],
  commLinks: {},
  phase: 'IDLE',
  aarReport: null,
  role: null,
  joinAs: () => {},
  sendRadioMessage: () => {},
  acknowledgeRadioMessage: () => {},
});

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const socketRef = useRef<AppSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [scenarioState, setScenarioState] = useState<ScenarioState | null>(null);
  const [participantState, setParticipantState] = useState<ParticipantState | null>(null);
  const [events, setEvents] = useState<ScenarioEvent[]>([]);
  const [intel, setIntel] = useState<IntelligenceReport[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [radioMessages, setRadioMessages] = useState<RadioMessage[]>([]);
  const [commLinks, setCommLinks] = useState<Record<string, CommunicationLink>>({});
  const [phase, setPhase] = useState<ScenarioPhase>('IDLE');
  const [aarReport, setAarReport] = useState<AARReport | null>(null);
  const [role, setRole] = useState<ParticipantRole | null>(null);

  useEffect(() => {
    const socket: AppSocket = io('http://localhost:3001', {
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('request_state');
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('scenario_state', (state) => {
      setScenarioState(state);
      setEvents(state.events || []);
      setDecisions(state.decisions || []);
      setRadioMessages(state.world?.radioMessages || state.radioMessages || []);
      setCommLinks(state.world?.commLinks || {});
      setPhase(state.world?.phase || 'IDLE');
      if (state.world?.allIntel) {
        const delivered = state.world.allIntel.filter((r: IntelligenceReport) => r.deliveredAt !== undefined);
        setIntel(delivered);
      }
    });

    socket.on('participant_state', (state) => {
      setParticipantState(state);
      if (state.radioMessages) {
        setRadioMessages(state.radioMessages);
      }
      if (state.visibleIntel) {
        setIntel(prev => {
          const newIds = new Set(prev.map(r => r.id));
          const merged = [...prev];
          for (const r of state.visibleIntel) {
            if (!newIds.has(r.id)) merged.push(r);
          }
          return merged;
        });
      }
    });

    socket.on('new_event', (event) => {
      setEvents((prev) => [...prev, event]);
    });

    socket.on('new_intel', (report) => {
      setIntel((prev) => {
        if (prev.find((r) => r.id === report.id)) return prev;
        return [...prev, report];
      });
    });

    socket.on('new_decision', (decision) => {
      setDecisions((prev) => [...prev, decision]);
    });

    socket.on('new_radio_message', (msg) => {
      setRadioMessages((prev) => {
        if (prev.find((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    });

    socket.on('radio_acknowledged', (msg) => {
      setRadioMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, status: 'ACKNOWLEDGED', acknowledgedAt: msg.acknowledgedAt, acknowledgedBy: msg.acknowledgedBy } : m))
      );
    });

    socket.on('comm_update', (links) => {
      setCommLinks(links);
    });

    socket.on('phase_change', (newPhase) => {
      setPhase(newPhase);
    });

    socket.on('aar_ready', (report) => {
      setAarReport(report);
      setDecisions(report.decisions || []);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const joinAs = (newRole: ParticipantRole) => {
    setRole(newRole);
    socketRef.current?.emit('join', newRole);
  };

  const sendRadioMessage = (recipient: ParticipantRole, message: string) => {
    if (!message.trim()) return;
    socketRef.current?.emit('send_radio_message', { recipient, message: message.trim() });
  };

  const acknowledgeRadioMessage = (messageId: string) => {
    socketRef.current?.emit('acknowledge_radio_message', { messageId });
  };

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        connected,
        scenarioState,
        participantState,
        events,
        intel,
        decisions,
        radioMessages,
        commLinks,
        phase,
        aarReport,
        role,
        joinAs,
        sendRadioMessage,
        acknowledgeRadioMessage,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
