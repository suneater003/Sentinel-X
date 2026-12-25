# SENTINEL-X — SCENARIO LOGIC & DECISION BRANCHING REVIEW

This report evaluates the five standard training scenarios in **SENTINEL-X**, detailing the causal flow, information states, commander choices, team executions, and subsequent environmental evolutions.

---

## 1. SCENARIO A: BASELINE UNCERTAINTY & BRANCHING DECISION MODEL

### Triggers & Injections
- **T+00:00:** Exercise start; convoy accelerates along Primary MSR.
- **T+00:25:** Falcon UAV detects anomalous ground movement in Sector B defilade.
- **T+00:30:** Air ISR downlink degraded (+8.0s latency).
- **T+00:45:** Cyber/EW data feed dropped due to tactical RF jamming in Sector D.
- **T+00:55:** Land Patrol reports Sector B clear.
- **T+01:00:** Delayed Falcon UAV report delivered to Commander; contradictory intelligence alert triggered (`DECISION_REQUIRED`).

### Available Branches & World Consequences
1. **`HOLD_POSITION`:**
   - **Immediate Effect:** Convoy halted, speed 0 km/h, route progress suspended.
   - **Consequence:** Mission ETA increases by +2:30 min. Convoy remains outside next route segment.
   - **Follow-up:** Supplemental Falcon UAV surveillance pass conducted at T+4s; new report delivered; Decision 2 triggered.
2. **`ADVANCE_ALPHA`:**
   - **Immediate Effect:** Convoy commits along Primary MSR at 45 km/h.
   - **Consequence:** Forward progress increases; route progress toward Sector D advances.
   - **Follow-up:** Scout Alpha progress report arrives at T+4s with unconfirmed ridgeline contact; Decision 2 triggered.
3. **`REDIRECT_ALPHA`:**
   - **Immediate Effect:** Convoy diverts onto Sector F bypass at 35 km/h.
   - **Consequence:** Waypoint trajectory altered; ETA increases by +4:00 min.
   - **Follow-up:** Falcon UAV conducts Sector F sweep (Confidence: MEDIUM, no confirmed contact).
4. **`REQUEST_AIR_RECON`:**
   - **Immediate Effect:** Tasking sent over Command Voice radio to Air Operator.
   - **Consequence:** Falcon UAV changes orbit to targeted low-altitude scan over Sector B.
   - **Follow-up:** Targeted FLIR observation delivered at T+4s; Decision 2 triggered.

### Operational Analysis
- **WHAT CHANGED IN THE WORLD?** Convoy halted at staging perimeter, speed reduced from 35 km/h to 0 km/h, mission ETA increased by 150 seconds.
- **WHAT DID EACH ROLE KNOW?**
  - *Instructor:* Full ground truth (RED-01 hostile ambush element stationary in Sector B ridgeline).
  - *Commander:* Contradictory reports (Bravo Team says clear; delayed Falcon report says movement detected).
  - *Land Team:* Local visual observation: Sector B road clear at 08:45.
  - *Air Team:* UAV FLIR sensor telemetry showing movement in defilade.
  - *Cyber Team:* Tactical jammer active in Sector D; digital uplink to Commander offline.
- **WHAT DID THE COMMANDER DO?** Selected `HOLD_POSITION` with rationale: "Sector B reports contradictory. Holding convoy at staging boundary."
- **WHAT DID THE TEAMS DO?** Lead Escort acknowledged hold order, halted convoy, and assumed perimeter defense. Air Operator maintained surveillance orbit.
- **WHAT HAPPENED NEXT?** Falcon UAV completed a supplemental surveillance sweep, delivering confirmed contact data at T+01:14. The Commander adapted with Decision 2 (`REDIRECT_ALPHA`), safely diverting the convoy onto Sector F bypass.

---

## 2. SCENARIO B: CONCURRENT OBSTRUCTION & ADVANCE ARBITRATION

### Concurrency & Priority Arbitration
- Instructor injects physical route obstruction at Checkpoint Delta at nearly the identical timestamp as Commander submits `ADVANCE_ALPHA`.
- Simulation Oracle executes hard physical safety state change first (`Priority 1`), marking Primary MSR as `BLOCKED`.
- Advance command evaluated against updated WorldState: advance through active obstruction is rejected (`COMMAND_BLOCKED`).

### Operational Analysis
- **WHAT CHANGED IN THE WORLD?** Roadblock debris placed at Checkpoint Delta. Primary MSR marked `BLOCKED`. Convoy halted at obstacle perimeter (speed 0 km/h).
- **WHAT DID EACH ROLE KNOW?**
  - *Instructor:* Roadblock active at Checkpoint Delta.
  - *Commander:* Advance rejected; Scout Alpha roadblock report received.
  - *Land Team:* Roadblock directly observed at Checkpoint Delta.
  - *Air / Cyber:* Operational feeds normal.
- **WHAT DID THE COMMANDER DO?** Attempted `ADVANCE_ALPHA`, which was blocked by the engine, followed by adapting to `REDIRECT_ALPHA`.
- **WHAT DID THE TEAMS DO?** Lead Escort arrested forward motion before obstacle and reported impassable debris to Command Post.
- **WHAT HAPPENED NEXT?** Commander ordered reroute via Sector F southern bypass; convoy transitioned onto alternate route.

---

## 3. SCENARIO C: ALTERNATE ROUTE BYPASS EXECUTION

### Physical Route Simulation
- Rather than teleporting, the convoy transitions to `ALTERNATE_SECTOR_F`.
- Waypoint coordinates traverse the southern defilade at 35 km/h.
- Falcon UAV conducts Sector F sweep. Report returned states: "No confirmed contact detected during current scan. Confidence: MEDIUM." (No satellite references; preserves uncertainty).

### Operational Analysis
- **WHAT CHANGED IN THE WORLD?** Convoy path shifted to southern bypass coordinates; ETA extended by +4:00 min.
- **WHAT DID EACH ROLE KNOW?**
  - *Commander:* Sector F route active; Falcon sweep reports no detected contact (Confidence: MEDIUM).
  - *Land Team:* Escorting convoy along southern dirt trail.
  - *Air Team:* Falcon UAV sweep complete over Sector F.
  - *Cyber Team:* Monitoring southern approach for RF anomalies.
- **WHAT DID THE COMMANDER DO?** Executed `REDIRECT_ALPHA` to bypass contested MSR.
- **WHAT DID THE TEAMS DO?** Land patrol adjusted navigation headings and escorted convoy along bypass.
- **WHAT HAPPENED NEXT?** Convoy continued movement along Sector F toward FOB Echo.

---

## 4. SCENARIO D: TACTICAL AIR RECONNAISSANCE TASKING

### Multi-Step Simulation Loop
1. Commander transmits radio order via `COMMAND_VOICE`.
2. Air Operator receives radio message on console.
3. Air Operator acknowledges order (status transitions `DELIVERED` → `ACKNOWLEDGED`).
4. Falcon UAV flight path changes from wide orbit to low-altitude targeted sweep.
5. Simulated sensor passes over Sector B coordinates and executes scan.
6. Observation generated with timestamp.
7. Report delivered to Command Post over active `AIR_ISR` channel.

### Operational Analysis
- **WHAT CHANGED IN THE WORLD?** Falcon UAV orbit angle and flight coordinates repositioned over Sector B core (74N, 22W).
- **WHAT DID EACH ROLE KNOW?**
  - *Commander:* Air tasking submitted and acknowledged; awaiting targeted recon report.
  - *Air Operator:* Tasking received; UAV flight profile reprogrammed to low-altitude sweep.
- **WHAT DID THE COMMANDER DO?** Issued `REQUEST_AIR_RECON` via radio and tactical decision console.
- **WHAT DID THE TEAMS DO?** Air Operator acknowledged radio order and adjusted UAV mission profile.
- **WHAT HAPPENED NEXT?** UAV executed targeted scan and delivered FLIR report confirming contact signatures in defilade.

---

## 5. SCENARIO E: COMMUNICATION FAILURE & RESTORATION

### Channel Independence & Stale Report Handling
- Cyber data feed severed (`CYBER_EW_DATA = DROPPED`).
- Commander retains full voice radio communication with Cyber Operator over independent `COMMAND_VOICE`.
- When comms are restored via `RESTORE_COMMS`, queued reports are delivered with age evaluation. Reports older than threshold are flagged `STALE`.

### Operational Analysis
- **WHAT CHANGED IN THE WORLD?** Electronic jamming introduced in Sector D, severing data uplink. Later restored to nominal.
- **WHAT DID EACH ROLE KNOW?**
  - *Commander:* Cyber telemetry lost; voice radio net functional.
  - *Cyber Team:* Data uplink lost; local RF receiver active; receiving Commander inquiries via radio.
- **WHAT DID THE COMMANDER DO?** Polled Cyber team over voice radio while data link was severed.
- **WHAT DID THE TEAMS DO?** Cyber Operator acknowledged voice radio order and reported local RF anomaly status verbally.
- **WHAT HAPPENED NEXT?** Channels restored to ONLINE; queued reports delivered with age metadata.
