# SENTINEL-X — ROLE OPERATIONS & RESPONSIBILITY CONTRACT

This document defines the operational contract, information boundaries, sensor ranges, commands, and responsibilities for each participant in **SENTINEL-X**.

---

## SENSOR RANGE & DETECTION SPECIFICATION

> [!NOTE]
> All sensor ranges are specified in **fictional simulation distance units** for training purposes. They do NOT represent real-world military equipment capabilities.

Detection is determined authoritatively by the simulation engine using:
```
distance <= sensor.range 
AND sensor.active === true 
AND sensor.status !== 'OFFLINE'
```

- **Land Ground Sensor (`SENSOR-LAND-01`):** `range = 250 simulation units`. Visual/FLIR sweep from ground patrol.
- **UAV Aerial Sensor (`SENSOR-UAV-01`):** `range = 600 simulation units`. Electro-optical FLIR sweep from Falcon UAV.
- **Cyber / Electronic Sensor (`SENSOR-CYBER-01`):** `range = 1000 simulation units`. Wideband RF intercept receiver array.

---

## 1. EXERCISE CONTROLLER (INSTRUCTOR / EXCON)
- **Role Designation:** `INSTRUCTOR` (`EXCON-01`)
- **Operational Authority:** Exercise Controller / Simulation Master. Does NOT command tactical units.
- **Information Boundary:** **100% Ground Truth**. Observes unfiltered unit positions, hostile elements, RF emitters, and raw communication link states.
- **Controls & Actions:**
  - Exercise Timeline: Start, Pause, Resume, Reset, Clock Multiplier (1X, 2X, 5X), Benchmark Run.
  - Degradation Injections:
    - Degrade Air ISR (Falcon UAV downlink latency +8.0s).
    - Drop Cyber/EW Data (Simulate electronic RF jamming in Sector D).
    - Inject Conflicting Intelligence (Contradictory reports in Sector B).
    - Inject Physical Route Obstruction (Roadblock at Checkpoint Delta).
    - Inject UAV Sensor Anomaly (Optical FLIR degradation).
    - Inject RF Spectrum Anomaly (Wideband directional jammer active).
    - Restore All Communications.

---

## 2. TASK FORCE COMMANDER (COMMAND POST)
- **Role Designation:** `COMMANDER` (`COMMAND-01`)
- **Operational Authority:** Operational Decision-Maker.
- **Information Boundary:** **Filtered Perception**. Only receives intelligence reports delivered through active communication channels. Cannot see hidden contacts or raw ground truth.
- **Controls & Actions:**
  - Issue Tactical Orders over `COMMAND_VOICE` radio net to Land, Air, and Cyber sub-units.
  - Choose Tactical Decisions under uncertainty:
    - `HOLD_POSITION` (Establish defensive perimeter; pause route progress; open surveillance window).
    - `ADVANCE_ALPHA` (Commit convoy along Primary MSR toward Checkpoint Delta).
    - `REDIRECT_ALPHA` (Divert convoy through alternate Sector F southern bypass).
    - `REQUEST_AIR_RECON` (Task Falcon UAV for targeted low-altitude scan over Sector B).
  - Submit operational rationale (tags and free-text doctrinal justification).

---

## 3. LAND RECONNAISSANCE PATROL (BRAVO TEAM)
- **Role Designation:** `LAND` (`LAND-02`)
- **Operational Authority:** Ground Reconnaissance & Escort Element.
- **Information Boundary:** Ground reconnaissance sensor footprint (`SENSOR-LAND-01`, range = 250 simulation units) and localized observations.
- **Controls & Actions:**
  - Receive Commander radio orders over `COMMAND_VOICE`.
  - Acknowledge radio orders (transitions message from `DELIVERED` to `ACKNOWLEDGED`).
  - Conduct ground sweeps and report sector security status.
  - Escort logistics convoy along designated route.

---

## 4. AIR ISR OPERATOR (FALCON UAV)
- **Role Designation:** `AIR` (`AIR-01`)
- **Operational Authority:** Tactical UAV Operator.
- **Information Boundary:** Aerial electro-optical FLIR sensor footprint (`SENSOR-UAV-01`, range = 600 simulation units). Subject to `AIR_ISR` downlink latency or drop.
- **Controls & Actions:**
  - Receive Commander tasking orders.
  - Acknowledge orders.
  - Reprogram Falcon UAV orbit: Routine ISR Orbit vs Targeted Low-Altitude Scan.
  - Transmit aerial reconnaissance reports to Command Post.

---

## 5. CYBER / ELECTRONIC WARFARE (GHOST EW)
- **Role Designation:** `CYBER` (`CYBER-01`)
- **Operational Authority:** Tactical Spectrum & Signals Intelligence.
- **Information Boundary:** Wideband RF intercept receiver array (`SENSOR-CYBER-01`, range = 1000 simulation units). Subject to tactical jamming.
- **Controls & Actions:**
  - Monitor electromagnetic spectrum for hostile frequency bursts and jamming emissions.
  - Receive Commander tasking orders via independent `COMMAND_VOICE` radio net.
  - Maintain localized RF emitter tracking even when data uplink to Commander is severed.
  - Transmit electronic intelligence reports upon channel availability.

---

## COMMUNICATION CHANNEL CONTRACT

| Channel | Carrier | Function | Failure Mode | Impact on Other Channels |
|---|---|---|---|---|
| **COMMAND_VOICE** | Tactical VHF Radio Net | Commander ↔ Subordinate orders & acknowledgments | Offline / Jammed | Independent; does not affect data feeds |
| **LAND_DATA** | Digital Ground Telemetry | Convoy & Bravo Patrol location & speed telemetry | Severed | Radio net remains functional |
| **AIR_ISR** | Video / Sensor Datalink | Falcon UAV FLIR video & contact telemetry | Delayed (+8.0s) / Dropped | Radio net remains functional |
| **CYBER_EW_DATA** | RF Spectrum Telemetry | Ghost EW intercept bearings & emissions feed | Dropped (Jamming) | Radio net remains functional |
