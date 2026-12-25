# SENTINEL-X architecture

## Main idea

There is one simulated world, held in memory by one `ScenarioEngine` on the server. Browsers display it and request changes. They never change it directly.

```mermaid
flowchart TD
    M[Socket message] --> R[index.ts<br/>routes it to the engine]
    R --> V[Engine checks it<br/>against the world]
    V --> U[World changes]
    K[Clock: tick every 100 ms] --> U
    U --> B[Callbacks]
    B --> O[Broadcast state, events,<br/>reports and decisions]
```

## Parts

| Part | File | Role |
|---|---|---|
| Server entry | `server/src/index.ts` | HTTP routes, socket events, who is connected |
| Engine | `server/src/scenarioEngine.ts` | Clock, movement, sensors, reports, orders, review |
| Shared types | `shared/types.ts` | State, events, decisions and socket messages |
| Client state | `client/src/context/SocketContext.tsx` | Connection and latest state for all pages |
| Map | `client/src/components/TacticalMap.tsx` | Draws units, routes and contacts |

## The clock

`tick()` runs every 100 ms. Each tick:

1. moves the convoy, drone, patrol and contacts;
2. works out what each sensor can detect;
3. runs scheduled events and delivers delayed reports;
4. rebuilds each role's view and broadcasts the state.

`step()` moves time forward without waiting, for use in tests.

## True state and known state

The engine keeps what is **true** apart from what each role has been **told**. `createParticipantState()` builds a view for each role from delivered reports, sensors and working links.

Current limit: the server also broadcasts the complete `scenario_state` to every client. The separation helps honest participants, but it doesn't protect the information.

## Communication links

| Channel | Carries |
|---|---|
| `COMMAND_VOICE` | Radio messages and acknowledgements |
| `LAND_DATA` | Ground reports |
| `AIR_ISR` | Drone observations |
| `CYBER_EW_DATA` | Cyber and spectrum reports |

Each can be `ONLINE`, `DELAYED`, `DEGRADED` or `DROPPED`, independently of the others. Radio messages queue when the voice channel is down or the recipient is offline, and are delivered later.

## What happens to a decision

1. The commander sends an action, reasons and the reports they relied on.
2. The engine checks the action. For example, an advance is refused if the route is blocked.
3. It applies the result and may schedule a follow-up report.
4. It saves an `InformationSnapshot`: what was known, what wasn't, and the state of each link.

The snapshot matters most. It lets the review ask "was this reasonable with what you knew?" and not only "did it work?"

## After-action review

`generateAAR()` collects events, decisions, consequences, radio traffic, link changes and timing metrics. The review exists only in memory.

## Before any shared deployment

1. Log users in and fix their role on the server.
2. Check permission for every socket message.
3. Send role-specific state only.
4. Validate message contents and restrict allowed origins.
5. Store exercises and reviews in a database.
