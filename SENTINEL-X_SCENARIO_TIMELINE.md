# SENTINEL-X — SCENARIO MASTER TIMELINES & ARBITRATION FLOW

This document records the temporal execution flow, branching decision logic, and causal arbitration chains for standard training exercises in **SENTINEL-X**.

---

## 1. SCENARIO A: BASELINE + DEGRADATION & MULTI-DECISION BRANCHING

```
[T+00:00] EXERCISE START
    ↓ Convoy commences transit on Primary MSR at 35 km/h
[T+00:25] AIR RECON OBSERVATION
    ↓ Falcon UAV FLIR detects motion in Sector B defilade (Confidence: MEDIUM)
[T+00:30] SENSOR DOWNLINK DEGRADATION
    ↓ AIR_ISR channel degraded by controller (+8.0s latency)
    ↓ COMMAND_VOICE tactical radio net remains 100% ONLINE
[T+00:45] SPECTRUM JAMMING INJECTION
    ↓ CYBER_EW_DATA channel dropped (Active jammer in Sector D)
    ↓ Commander loses digital RF feed; Ghost EW continues local tracking
[T+01:00] CONFLICTING INTELLIGENCE INJECTION
    ↓ Bravo Team reports Sector B clear (ground patrol sweep complete)
    ↓ Falcon UAV delayed FLIR report arrives indicating possible contact
    ↓ DECISION_REQUIRED prompt triggered on Commander COP
[T+01:10] COMMANDER DECISION 1: HOLD_POSITION
    ↓ Command received and validated against world state (ACCEPTED)
    ↓ Convoy velocity arrested to 0 km/h; defensive perimeter established
    ↓ Mission ETA increased by +2:30 min
    ↓ Convoy remains outside next route segment while additional surveillance is obtained
[T+01:14] SUPPLEMENTAL SURVEILLANCE REPORT DELIVERED
    ↓ Falcon UAV completes supplemental surveillance pass over Sector B
    ↓ Optical/FLIR scan observed 6-8 dispersed ground personnel with thermal signatures
    ↓ New observation delivered to Commander COP (Confidence: MEDIUM)
    ↓ DECISION_REQUIRED prompt triggered for subsequent tactical choice
[T+01:20] COMMANDER DECISION 2: REDIRECT_ALPHA
    ↓ Convoy diverted to Sector F southern bypass (speed 35 km/h, ETA +4:00 min)
    ↓ Falcon UAV conducts Sector F reconnaissance sweep (Confidence: MEDIUM)
    ↓ Convoy transit continues toward Objective Echo along alternate corridor
```

---

## 2. SCENARIO B: CONCURRENT OBSTRUCTION & ADVANCE ARBITRATION

```
[T+00:00] CONVOY ADVANCING ALONG PRIMARY MSR
    ↓ Convoy approaching Checkpoint Delta at 40 km/h
[T+00:15] CONCURRENT INTERVENTION RACE
    ├── INSTRUCTOR: INJECT_ROUTE_OBSTRUCTION (Checkpoint Delta roadblock)
    └── COMMANDER: ADVANCE_ALPHA (Order to accelerate transit)
[T+00:15.010] SIMULATION ORACLE ARBITRATION
    ↓ 1. Hard safety change processed first: Primary MSR marked BLOCKED
    ↓ 2. Advance command evaluated against updated WorldState
    ↓ 3. Result: COMMAND_VALIDATED [BLOCKED]
    ↓ 4. COMMAND_BLOCKED event emitted; convoy halts immediately at obstacle perimeter (speed 0 km/h)
    ↓ 5. Scout Alpha delivers roadblock report: "Route blocked at Checkpoint Delta. Reroute required."
[T+00:20] COMMANDER ADAPTATION
    ↓ Commander receives roadblock intelligence
    ↓ Commander selects REDIRECT_ALPHA
    ↓ Command validated against Sector F southern bypass: ACCEPTED
    ↓ Convoy transitions to ALTERNATE_SECTOR_F; bypasses obstacle safely
```

---

## 3. END-TO-END CAUSAL CHAIN MODEL

```
WORLD STATE CHANGE
    ↓
SENSOR SWEEP (Distance <= Sensor Range)
    ↓
OBSERVATION GENERATION (Observation Timestamp)
    ↓
COMMUNICATION CHANNEL EVALUATION (Online / Delayed / Dropped)
    ↓
REPORT TRANSMISSION & DELIVERY (Delivery Timestamp & Age Check)
    ↓
COMMANDER PERCEPTION & DECISION (DECISION 1)
    ↓
COMMAND VALIDATION AGAINST AUTHORITATIVE WORLD STATE
    ↓
SUBORDINATE EXECUTION & ACKNOWLEDGMENT
    ↓
PHYSICAL WORLD STATE CONSEQUENCE (Speed, Route, ETA)
    ↓
NEW SENSOR OBSERVATION & DELIVERY
    ↓
SUBSEQUENT ADAPTIVE DECISION (DECISION 2)
    ↓
SCENARIO RESOLUTION & FORENSIC AAR RECONSTRUCTION
```
