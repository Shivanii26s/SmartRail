# SmartRail

## Project overview

SmartRail is a browser-based educational simulation of railway interlocking. It demonstrates how train routes, track occupancy, a shared junction, signals, and an emergency stop can be represented in a small control dashboard.

## Problem statement

Two trains may approach a shared railway section. Without route locking and occupancy checks, conflicting movement requests could allow both trains to enter the protected section.

## Proposed solution

The simulation grants one route through the shared junction at a time. A live dashboard reflects the train state, route reservation, track sensors, junction occupancy, and collision-risk assessment. The interlocking blocks a second route request while the junction is reserved.

## Key features

- Train A and Train B controls with route requests and discrete movement.
- Exclusive shared-junction reservation and occupancy checks.
- Live top-down diagram with train positions, approach-track occupancy, reserved route, junction lock, and signal aspects.
- SAFE, CAUTION, and DANGER assessment with state-based explanations and recommendations.
- Emergency Stop, reset, automatic scheduler, movement interval control, finite-state display, counters, and event log.
- Responsive dark control-room interface.

## How interlocking works in this simulation

Each train has four states: waiting (S0), approach (S1), shared junction (S2), and destination (S3). A route request reserves the junction for that train. A second request is rejected until the reservation is released. A train cannot move without a route, and the junction occupancy check prevents entry without the matching reservation. Reaching S3 releases the route. Emergency Stop blocks route requests and movement until reset.

The app models a single shared-junction route; it does not offer selectable alternate or independent routes.

## Collision-risk detection

The assessment reads the simulation's train states, route flags, junction owner, and emergency state:

- **SAFE:** no train is approaching or occupying the protected junction; an idle reservation alone is not treated as a collision.
- **CAUTION:** a train is approaching or occupies the junction while its reservation is held.
- **DANGER:** conflicting junction occupancy or an inconsistent reservation/occupancy state is detected. The existing Emergency Stop is activated.

The interlocking normally prevents conflicting states through the UI. DANGER handling is retained as a defensive response for inconsistent simulation state; it is not a real-world safety system.

## Technology stack

- HTML5
- CSS3
- Vanilla JavaScript
- No package installation or external runtime dependencies

## System architecture

- `index.html` defines the dashboard, controls, live diagram, sensors, risk panel, and event log.
- `script.js` owns the train/interlocking state, control actions, collision assessment, and UI rendering.
- `style.css` provides the responsive control-room presentation and visual signal/occupancy states.

The browser is the runtime; the JavaScript simulation state is the source of truth for the dashboard and diagram.

## Installation and execution

Requirements: Python 3 (for the built-in static file server) and a modern browser.

```sh
cd /Users/shivani/SmartRail
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). Stop the server with Ctrl+C. Alternatively, open `index.html` directly in a browser.

## Testing scenarios

Use **Reset Simulation** between cases:

1. Load or refresh the page; verify both trains are at S0, junction is free, signals are red, and risk is SAFE.
2. Request Train A's route; verify it is reserved, its signal changes, and its route is highlighted.
3. Reset and request Train B's route; verify the corresponding Train B display updates.
4. Request the other train's route while one holds the shared junction; verify it is denied and the first reservation remains.
5. Move a train through S1 and S2; verify its marker and occupancy move from its approach track to the junction.
6. Observe CAUTION on approach/occupancy and verify the recommendation and signal aspects update.
7. Exercise Emergency Stop; verify movement is blocked and signals show STOP. Reset and verify the initial state is restored.
8. Complete repeated sequential journeys for both trains; verify the junction is released and the display returns to SAFE.
9. In a controlled browser test only, inject conflicting/inconsistent state to exercise DANGER detection and automatic Emergency Stop. Normal controls should not produce this state.
10. Resize to a mobile viewport and check that dashboard content remains within the screen width.

## Limitations and future improvements

- The simulation has one shared route and no route-selection UI, independent junctions, or timetable/network model.
- State and event history are in-memory and reset on refresh; there is no persistence, backend, or multi-user synchronization.
- The four-state movement model and sensor behavior are intentionally simplified.
- Possible next steps include explicit alternate routes, richer track topology, authored automated tests, and saved scenario playback.

SmartRail is an educational demonstration only. It is not certified, validated, or suitable for controlling real railway infrastructure.
