# SmartRail — Protecting Shared Railway Sections Through Interlocking

## Project tagline

**SmartRail: a clear, interactive demonstration of safer train movement through shared track.**

## Problem

When multiple trains approach a shared junction, conflicting route authorization or unnoticed occupancy can create an unsafe movement condition.

## Proposed solution

SmartRail simulates an interlocking controller that reserves a shared junction for one train at a time, tracks movement through a four-state journey, and visualizes occupancy, signals, route locks, and collision risk in a responsive control-room dashboard.

## Main innovations

- Brings route ownership, occupancy sensors, signal aspects, train state, and risk assessment together in one live diagram and dashboard.
- Explains why the current condition is SAFE, CAUTION, or DANGER instead of presenting a disconnected alert.
- Keeps the interlocking and Emergency Stop as the simulation's source of truth; the visualization follows those states.

## Technical implementation

The project is a dependency-free browser application built with HTML, CSS, and vanilla JavaScript. `script.js` maintains both train states, route flags, junction ownership, and emergency state. The same state drives movement controls, sensors, risk assessment, signal aspects, and the track diagram. A four-state journey models waiting, approach, junction occupancy, and destination.

## Important features

- Train A and B route requests and manual movement.
- Exclusive shared-junction locking and occupancy checks.
- Live top-down diagram with train markers, occupied approaches, reserved route, junction status, and red/amber/green signals.
- Collision-risk explanation and recommended action.
- Emergency Stop, reset, automatic scheduler, movement interval, counters, finite-state display, and event log.
- Responsive dark dashboard and concise setup instructions.

## Safety mechanisms

The interlocking denies a second route while the shared junction is reserved and requires a train to own the reservation to enter the junction. The risk assessor distinguishes an idle reservation from an approaching train, occupied junction, or inconsistent state. A detected critical conflict activates the existing Emergency Stop. The simulation demonstrates concepts only; it is not certified or suitable for real railway operation.

## Demonstration workflow

1. Launch the page and show the initial SAFE state, red signals, and clear shared junction.
2. Request Train A's route; point out the reservation, highlighted path, and updated signal.
3. Try requesting Train B's route before Train A releases the junction; show the interlocking denial.
4. Move Train A through approach and junction; show the marker, occupancy sensors, and CAUTION assessment updating.
5. Continue Train A to its destination and show the junction release.
6. Request and move Train B through its route to demonstrate repeated sequential use.
7. Activate Emergency Stop, show movement inhibition, then reset to the initial state.
8. Explain that DANGER handling is tested with a controlled inconsistent state because normal interlocking blocks UI-generated conflicting authorization.

## Current limitations

- Only one shared-junction route is modeled; alternate and independent route selection is not implemented.
- The track network and train movement are deliberately simplified into four discrete states.
- State and log history are held in memory and do not persist across refreshes.
- DANGER is a defensive state path; conflicting occupancy is not reachable through normal UI controls while the interlocking behaves correctly.

## Future scope

Add selectable route definitions and multiple protected sections, persistent scenario history, deterministic automated regression tests, configurable sensor faults, and richer network visualization. Any future extension remains an educational simulation unless independently engineered and certified for a real safety-critical use.

## 60-second presentation script

> Railway junctions are shared resources: if two trains are authorized into the same protected section, the result can be dangerous. SmartRail makes that interlocking problem visible. In this browser simulation, each train moves through waiting, approach, junction, and destination states. Requesting a route locks the shared junction to one train, and a competing request is denied. The dashboard connects the actual simulation state to a live track diagram, occupancy sensors, signal aspects, and a SAFE, CAUTION, or DANGER assessment with a clear explanation. Emergency Stop halts movement, and reset restores the scenario. We built it with plain HTML, CSS, and JavaScript so it runs locally without dependencies. SmartRail is an educational demonstration—not a certified railway control system—and the next step is modeling selectable routes and a larger track network.
