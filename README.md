<h1 align="center">
<picture>
  <source media="(max-width: 640px)" srcset="docs/assets/hero-mobile.svg">
  <img src="docs/assets/hero.svg" width="100%" alt="SENTINEL-X. A convoy approaches a sector where two reports disagree.">
</picture>
</h1>

<p align="center"><b>A five-role training simulation about decisions under uncertainty. Smart India Hackathon 2026 prototype.</b></p>

<p align="center">
  <img src="docs/assets/badges/1-react.svg" height="26" alt="React: 18">
  <img src="docs/assets/badges/2-typescript.svg" height="26" alt="TypeScript: Vite">
  <img src="docs/assets/badges/3-express.svg" height="26" alt="Express: Socket.IO">
  <img src="docs/assets/badges/4-checks.svg" height="26" alt="Checks: 57 of 57">
  <img src="docs/assets/badges/5-status.svg" height="26" alt="Status: local prototype">
</p>

<p align="center">
  <a href="#one-minute-of-uncertainty"><img src="docs/assets/nav/demo.svg" height="42" alt="Demo"></a>
  <a href="#the-exercise"><img src="docs/assets/nav/features.svg" height="42" alt="Features"></a>
  <a href="#how-it-is-built"><img src="docs/assets/nav/architecture.svg" height="42" alt="Architecture"></a>
  <a href="#run-it-locally"><img src="docs/assets/nav/setup.svg" height="42" alt="Setup"></a>
  <a href="#roadmap"><img src="docs/assets/nav/roadmap.svg" height="42" alt="Roadmap"></a>
</p>

Five people join the same fictional exercise, but each sees a different part of it. Links slow down, reports disagree, and the commander still has to make a call. Afterwards, everyone can replay what was known and what the decision changed.

> The scenario, units and reports are entirely fictional. SENTINEL-X doesn’t connect to any real sensor, map, radio or operational system.

<p align="center"><a href="docs/ARCHITECTURE.md">Architecture</a> · <a href="docs/API.md">API and events</a> · <a href="SENTINEL-X_ROLE_OPERATIONS_GUIDE.md">Role guide</a></p>

## One minute of uncertainty

<p align="center">
  <a href="docs/assets/benchmark.gif"><img src="docs/assets/benchmark.gif" width="92%" alt="Commander screen changing over one minute until two reports conflict and a decision is required"></a><br>
  <sub>A real benchmark run on the commander’s screen, shortened to about 14 seconds.</sub>
</p>

First the drone reports arrive. Then the air link slows, the cyber link drops, and two reports disagree. **What would you order?**

**Try the interactive version:** move through this run with a slider, then give an order and see its effect. Clone or download the repository, then open [`showcase/index.html`](showcase/index.html) in a browser. GitHub shows that file as code and doesn’t run it.

## The problem

Training often tests whether people know the right answer when everything is clear. Real coordination is messier. Data arrives late, two teams report opposite things, and a good decision can still turn out badly.

SENTINEL-X makes that uncertainty something you can practise and discuss. It is designed for instructors running decision-making exercises and for the teams taking part. It was built as a Smart India Hackathon (SIH) 2026 prototype.

## The exercise

In **Operation Grey Signal**, a convoy is moving along a planned route while a drone, a ground patrol and a cyber/electronic-warfare team watch the area.

| Role | Screen | Job |
|---|---|---|
| **Instructor** | `/instructor` | Runs the clock, adds problems, sees the true picture |
| **Commander** | `/commander` | Weighs reports and gives orders with a reason |
| **Land team** | `/team/land` | Ground patrol reports and radio |
| **Air team** | `/team/air` | Drone observations |
| **Cyber team** | `/team/cyber` | Signal and spectrum information |

The commander can **hold**, **advance**, **redirect** or **request air reconnaissance**. Each choice changes the simulated world and can trigger new reports.

<details>
<summary><b>See four more team screens</b></summary>

<table>
<tr>
<td width="50%" valign="top"><a href="docs/assets/screens/instructor.png"><img src="docs/assets/screens/instructor.png" width="100%" alt="Instructor screen with controls to add problems"></a><br><sub>Instructor: the true picture and exercise controls</sub></td>
<td width="50%" valign="top"><a href="docs/assets/screens/land.png"><img src="docs/assets/screens/land.png" width="100%" alt="Land team screen"></a><br><sub>Land: ground patrol reports</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="docs/assets/screens/air.png"><img src="docs/assets/screens/air.png" width="100%" alt="Air team screen with delayed feed warning"></a><br><sub>Air: a delayed drone feed</sub></td>
<td width="50%" valign="top"><a href="docs/assets/screens/cyber.png"><img src="docs/assets/screens/cyber.png" width="100%" alt="Cyber team screen with lost link warning"></a><br><sub>Cyber: the data link is down</sub></td>
</tr>
</table>

</details>

### One decision, start to finish

<picture>
  <source media="(max-width: 640px)" srcset="docs/assets/flow-mobile.svg">
  <img src="docs/assets/flow.svg" width="100%" alt="Workflow. Inject: The instructor adds a delay, a loss or a conflict. Report: Each role receives its own information. Decide: The commander gives an order and a reason. Resolve: The server checks it and changes the world. Review: Everyone sees what was known, and when.">
</picture>

```mermaid
sequenceDiagram
    participant I as Instructor
    participant S as Server engine
    participant T as Teams
    participant C as Commander
    I->>S: Inject conflicting reports
    S->>T: Deliver each role's reports
    S->>C: "Clear" and "possible contact"
    S->>C: Decision required
    C->>S: Hold position, with a reason
    S->>S: Check against the world, apply effects, save what was known
    S->>C: Consequence, then a follow-up report
    I->>S: Request after-action review
    S-->>C: Timeline, decisions and metrics
```

Two ways to run it:

- **Instructor-controlled:** the instructor adds delays, signal loss, blocked routes, sensor failures and new contacts whenever they like.
- **Benchmark:** the same events happen every time, at 15, 30, 45 and 60 seconds, so different teams can be compared.

## Run it locally

You need Node.js and npm. Use **two terminals**.

```bash
# Terminal 1: server, http://localhost:3001
cd server
npm install
npm run dev
```

```bash
# Terminal 2: client, http://localhost:3000
cd client
npm install
npm run dev
```

Open `http://localhost:3000` in several tabs, choose a different role in each, and start the exercise from the instructor's tab. The [role guide](SENTINEL-X_ROLE_OPERATIONS_GUIDE.md) explains each screen.

<details>
<summary><b>Setup notes</b></summary>

- The root `npm start` script joins two commands with `&`. On Windows that runs them one after another, so the client never starts. Use two terminals.
- After `npm run build`, the server's `npm start` looks for `dist/index.js`, but the build writes `dist/server/src/index.js`. Use `npm run dev` for now.
- The client always connects to `http://localhost:3001`, so it works on one computer, not across a network, without a code change.
</details>

## How it is built

```mermaid
flowchart LR
    subgraph Browser tabs
        I[Instructor]
        C[Commander]
        T[Land, Air, Cyber]
        A[After-action review]
    end
    I & C & T & A <-->|Socket.IO| S[Express server]
    S --> E[ScenarioEngine]
    E --> W[(World state<br/>in memory)]
    X[shared/types.ts] -.-> S
    X -.-> C
```

**One engine owns the truth.** Browsers send requests, and only `ScenarioEngine` changes the world. That keeps every screen consistent and lets the same logic run in tests without a browser.

React 18, TypeScript and Vite on the client; Node.js, Express and Socket.IO on the server. Both use the same types from `shared/`.

## Testing

I ran the scenario harness on **25 December 2026** in a separate copy of the project: **57 of 57 checks passed**. TypeScript checks for the client and server also pass.

The checks cover role connections, scenarios A to E, system rules, radio messages, decision branches and simultaneous actions. They are automated checks of this prototype's logic. They don't show that the training itself is effective.

<details>
<summary><b>Run the harness</b></summary>

The harness connects to a **running** server and uses a package from the client, so install both parts and start the server first. Then:

```bash
cd server
npx ts-node --transpile-only src/simulationHarness.ts
```

- It **overwrites** the `SENTINEL-X_*` report files in the project root.
- It can exit normally even after a connection error, so look for `ALL SIMULATION TESTS COMPLETED SUCCESSFULLY`.
</details>

Reports: [validation](SENTINEL-X_SIMULATION_VALIDATION_REPORT.md) · [scenario timelines](SENTINEL-X_SCENARIO_TIMELINE.md) · [logic review](SENTINEL-X_SCENARIO_LOGIC_REVIEW.md)

## Prototype boundaries

- **Run it only on a trusted computer.** There is no login, and anyone who can reach the server can choose any role.
- **Role separation is visual.** Each screen shows its own view, but the server sends the full state to every browser.
- One exercise runs at a time, and nothing is saved when the server stops.
- The engine accepts duplicate orders, and radio messages can be acknowledged by the wrong role.

## Roadmap

- [x] Five roles, four independent links and two exercise modes
- [x] Decisions with consequences, and an after-action review
- [ ] Send each browser only what its role should know
- [ ] Add login, fixed roles and permission checks for every action
- [ ] Validate incoming messages and ignore duplicate orders
- [ ] Make the server address configurable, and fix the build and start scripts
- [ ] Support several exercises at once and save completed reviews
- [ ] Let instructors write their own scenarios

## Repository structure

```
client/src/pages/              One page per role, plus landing and review
client/src/components/         Tactical map, event feed, link status
server/src/scenarioEngine.ts   World rules, events, decisions, review
server/src/index.ts            HTTP routes and socket events
server/src/simulationHarness.ts  Automated scenario checks
shared/types.ts                Types used by both sides
```
