import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import { ScenarioEngine, scenarioEngine as engine } from './scenarioEngine';
import {
  ClientToServerEvents,
  ServerToClientEvents,
  ParticipantRole,
  IntelligenceReport,
  CommunicationLink,
  ScenarioState,
  ScenarioPhase,
  RadioMessage,
} from '../../shared/types';

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

const httpServer = createServer(app);
const io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

// Track connected participants
const connectedParticipants = new Map<string, ParticipantRole>();

// Engine callbacks
engine.onStateChange = (state: ScenarioState) => {
  io.emit('scenario_state', state);
  for (const [socketId, socketRole] of connectedParticipants.entries()) {
    io.to(socketId).emit('participant_state', engine.getParticipantState(socketRole));
  }
};

engine.onNewEvent = (event) => {
  io.emit('new_event', event);
};

engine.onIntel = (report: IntelligenceReport, role: ParticipantRole) => {
  for (const [socketId, socketRole] of connectedParticipants.entries()) {
    if (socketRole === role || socketRole === 'INSTRUCTOR' || socketRole === 'COMMANDER') {
      io.to(socketId).emit('new_intel', report);
    }
  }
};

engine.onCommUpdate = (links: Record<string, CommunicationLink>) => {
  io.emit('comm_update', links);
};

engine.onDecision = (decision) => {
  io.emit('new_decision', decision);
};

engine.onDecisionConsequence = (consequence) => {
  io.emit('decision_consequence', consequence);
};

engine.onRadioMessage = (msg: RadioMessage) => {
  io.emit('new_radio_message', msg);
};

engine.onRadioAcknowledged = (msg: RadioMessage) => {
  io.emit('radio_acknowledged', msg);
};

// REST endpoints
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', scenario: engine.getState().world.phase });
});

app.get('/api/state', (_req, res) => {
  res.json(engine.getState());
});

app.get('/api/aar', (_req, res) => {
  const aar = engine.generateAAR();
  res.json(aar);
});

// Socket.IO
io.on('connection', (socket) => {
  console.log(`[SENTINEL-X] Socket connected: ${socket.id}`);

  socket.on('join', (role: ParticipantRole) => {
    connectedParticipants.set(socket.id, role);
    engine.setParticipantConnected(role, true);
    console.log(`[SENTINEL-X] ${role} joined (${socket.id})`);

    const state = engine.getState();
    socket.emit('scenario_state', state);

    // Send participant-specific state
    const ps = engine.getParticipantState(role);
    socket.emit('participant_state', ps);

    // Broadcast participant join event
    const joinEvent = {
      id: socket.id + '-join',
      timestamp: state.world.scenarioClock,
      wallTime: Date.now(),
      type: 'PARTICIPANT_JOINED' as const,
      source: role,
      payload: { role, socketId: socket.id },
      severity: 'INFO' as const,
      description: `${role} connected to exercise.`,
    };
    io.emit('new_event', joinEvent);
  });

  socket.on('request_state', () => {
    const state = engine.getState();
    socket.emit('scenario_state', state);
    const role = connectedParticipants.get(socket.id);
    if (role) {
      socket.emit('participant_state', engine.getParticipantState(role));
    }
  });

  socket.on('instructor_action', (action) => {
    engine.handleInstructorAction(action);
  });

  socket.on('send_radio_message', (data) => {
    const sender = connectedParticipants.get(socket.id) || 'COMMANDER';
    engine.sendRadioMessage(sender, data.recipient, data.message);
  });

  socket.on('acknowledge_radio_message', (data) => {
    const role = connectedParticipants.get(socket.id) || 'LAND';
    engine.acknowledgeRadioMessage(data.messageId, role);
  });

  socket.on('submit_decision', (decision) => {
    engine.submitDecision(decision);
  });

  socket.on('request_aar', () => {
    const aar = engine.generateAAR();
    io.emit('aar_ready', aar);
  });

  socket.on('disconnect', () => {
    const role = connectedParticipants.get(socket.id);
    connectedParticipants.delete(socket.id);
    console.log(`[SENTINEL-X] ${role || 'Unknown'} disconnected (${socket.id})`);

    if (role) {
      engine.setParticipantConnected(role, false);
      const leaveEvent = {
        id: socket.id + '-leave',
        timestamp: engine.getState().world.scenarioClock,
        wallTime: Date.now(),
        type: 'PARTICIPANT_LEFT' as const,
        source: role,
        payload: { role },
        severity: 'WARNING' as const,
        description: `${role} disconnected from exercise.`,
      };
      io.emit('new_event', leaveEvent);
    }
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`[SENTINEL-X] Server running on port ${PORT}`);
  console.log(`[SENTINEL-X] WebSocket ready`);
});
