# SENTINEL-X API and events

Development server: `http://localhost:3001`. There is no login. Full payload types are in [`shared/types.ts`](../shared/types.ts).

## HTTP

| Method | Path | Returns |
|---|---|---|
| GET | `/health` | Server status and current phase |
| GET | `/api/state` | Complete scenario state |
| GET | `/api/aar` | Generates and returns the after-action review |

## Socket.IO: browser to server

| Event | Data | Purpose |
|---|---|---|
| `join` | Role name | Join as `INSTRUCTOR`, `COMMANDER`, `LAND`, `AIR` or `CYBER` |
| `request_state` | None | Ask for the latest state |
| `instructor_action` | `{ type, payload? }` | Control the exercise |
| `submit_decision` | Action, reasons, reports used | Give an order |
| `send_radio_message` | `{ recipient, message }` | Send a radio message |
| `acknowledge_radio_message` | `{ messageId }` | Confirm receipt |
| `request_aar` | None | Create the review and send it to everyone |

### Instructor actions

- **Exercise:** `START`, `START_BENCHMARK`, `PAUSE`, `RESUME`, `RESET`, `SET_SPEED`, `NEXT_PHASE`
- **Links:** `INJECT_AIR_DELAY`, `DROP_CYBER`, `RESTORE_COMMS`
- **Information:** `INJECT_CONFLICTING`, `INJECT_NEW_CONTACT`, `INJECT_CONTACT_LOST`, `INJECT_CONTACT_REACQUIRED`, `INJECT_PATROL_CONTACT_LOST`
- **World:** `INJECT_ROUTE_INTERRUPTION`, `INJECT_UAV_SENSOR_FAILURE`, `INJECT_SPECTRUM_ANOMALY`

`INJECT_OBJECTIVE_CHANGE` is declared in the shared types, but the engine doesn't handle it yet.

### Commander actions

`HOLD_POSITION`, `ADVANCE_ALPHA`, `REDIRECT_ALPHA`, `REQUEST_AIR_RECON`

## Socket.IO: server to browser

| Event | Sent to | Contains |
|---|---|---|
| `scenario_state` | Everyone | Complete state |
| `participant_state` | One browser | That role's view |
| `new_event` | Everyone | New timeline event |
| `new_intel` | The target role, commander and instructor | A report |
| `new_decision`, `decision_consequence` | Everyone | An order and its effect |
| `new_radio_message`, `radio_acknowledged` | Everyone | Radio updates |
| `comm_update` | Everyone | Link status |
| `aar_ready` | Everyone | The review |

`phase_change` and `error` exist in the shared types, but the server doesn't send them.
