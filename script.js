const trains = {
    A: { state: 0, route: false },
    B: { state: 0, route: false }
};

let junctionOwner = null;
let collisionAttempts = 0;
let blockedMovements = 0;
let emergency = false;
let autoRunning = false;
let autoTimer = null;

const stateNames = [
    "S0 - WAITING",
    "S1 - APPROACH",
    "S2 - JUNCTION",
    "S3 - DESTINATION"
];

function log(message) {
    const logBox = document.getElementById("log");
    const entry = document.createElement("p");
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    logBox.prepend(entry);
}

function requestRoute(train) {
    if (emergency) {
        log("Route request rejected: emergency stop is active.");
        return;
    }

    if (trains[train].state === 3) {
        log(`Train ${train} has already reached its destination.`);
        return;
    }

    if (trains[train].route) {
        log(`Train ${train} already has a route.`);
        return;
    }

    if (junctionOwner !== null) {
        collisionAttempts++;
        log(`SAFETY BLOCK: Train ${train} denied. Junction reserved by Train ${junctionOwner}.`);
        updateDashboard();
        return;
    }

    junctionOwner = train;
    trains[train].route = true;

    log(`Route granted to Train ${train}. Junction locked.`);
    updateDashboard();
}

function moveTrain(train) {
    if (emergency) {
        log(`Train ${train} movement blocked: emergency stop active.`);
        return;
    }

    const current = trains[train];

    if (current.state === 3) {
        log(`Train ${train} has already arrived.`);
        return;
    }

    if (!current.route) {
        log(`Train ${train} cannot move: route not reserved.`);
        blockedMovements++;
        updateDashboard();
        return;
    }

    const nextState = current.state + 1;

    // Simulated track occupancy check
    if (nextState === 2 && junctionOwner !== train) {
        collisionAttempts++;
        log(`OCCUPANCY SENSOR: Train ${train} blocked from entering occupied junction.`);
        updateDashboard();
        return;
    }

    current.state = nextState;

    log(`Train ${train} moved to ${stateNames[current.state]}.`);

    if (current.state === 3) {
        current.route = false;
        junctionOwner = null;
        log(`Train ${train} arrived safely. Junction released.`);
    }

    updateDashboard();
}

function updateDashboard() {
    const assessment = assessCollisionRisk();

    document.getElementById("stateA").textContent = stateNames[trains.A.state];
    document.getElementById("stateB").textContent = stateNames[trains.B.state];

    setSignalAspect("A", assessment);
    setSignalAspect("B", assessment);

    const junctionOccupant = ["A", "B"].find(
        train => trains[train].state === 2
    );
    document.getElementById("junctionStatus").textContent = junctionOccupant
        ? `OCCUPIED - TRAIN ${junctionOccupant}`
        : junctionOwner
            ? `RESERVED - TRAIN ${junctionOwner}`
            : "FREE";

    document.getElementById("collisionCount").textContent = collisionAttempts;
    document.getElementById("blockedCount").textContent = blockedMovements;

    const activeCount = ["A", "B"].filter(
        train => trains[train].state < 3
    ).length;

    document.getElementById("activeCount").textContent = activeCount;

    // Track occupancy sensors
    const occupiedA = trains.A.state < 2;
    const occupiedB = trains.B.state < 2;
    const junctionOccupied = junctionOccupant !== undefined;

    setSensor("trackAStatus", "sensorA", occupiedA);
    setSensor("trackBStatus", "sensorB", occupiedB);
    setSensor("junctionTrackStatus", "junctionSensor", junctionOccupied);

    // Train positions
    const positions = [8, 34, 52, 82];

    document.getElementById("trainAVisual").style.left =
        positions[trains.A.state] + "%";

    document.getElementById("trainBVisual").style.left =
        positions[trains.B.state] + "%";

    document.getElementById("dfaDisplay").innerHTML =
        `Train A: ${stateNames[trains.A.state]}<br>` +
        `Train B: ${stateNames[trains.B.state]}<br>` +
        `Junction: ${junctionOwner ? "Reserved by Train " + junctionOwner : "Available"}<br>` +
        `Emergency Stop: ${emergency ? "ACTIVE" : "OFF"}`;

    const systemStatus = document.getElementById("systemStatus");
    systemStatus.textContent = emergency ? "EMERGENCY STOP ACTIVE" : "SYSTEM ONLINE";
    systemStatus.className = emergency
        ? "system-status system-status-emergency"
        : "system-status";

    const emergencyButton = document.getElementById("emergencyButton");
    emergencyButton.setAttribute("aria-pressed", String(emergency));
    emergencyButton.textContent = emergency
        ? "🛑 EMERGENCY STOP ACTIVE"
        : "🛑 EMERGENCY STOP";
    emergencyButton.classList.toggle("is-active", emergency);

    updateRiskPanel(assessment);
    updateRailwayDiagram(assessment, junctionOccupant);
}

function setSignalAspect(train, assessment) {
    const aspect = emergency || assessment.level === "danger" || !trains[train].route
        ? "red"
        : assessment.level === "caution"
            ? "amber"
            : "green";
    const cardSignal = document.getElementById(`signal${train}`);
    const visualSignal = document.getElementById(`signalVisual${train}`);

    cardSignal.textContent = aspect.toUpperCase();
    cardSignal.className = aspect;
    visualSignal.dataset.aspect = aspect;
    document.getElementById(`signalCaption${train}`).textContent =
        aspect === "green" ? "PROCEED" : aspect === "amber" ? "CAUTION" : "STOP";
}

function updateRailwayDiagram(assessment, junctionOccupant) {
    const positions = [8, 34, 52, 82];

    ["A", "B"].forEach(train => {
        const current = trains[train];
        const lane = document.getElementById(`lane${train}`);
        const trainMarker = document.getElementById(`train${train}Visual`);

        lane.dataset.occupied = current.state < 2;
        lane.dataset.reserved = current.route;
        trainMarker.style.left = `${positions[current.state]}%`;
        trainMarker.dataset.position = current.state;
        trainMarker.dataset.stopped = emergency;
    });

    const junctionZone = document.getElementById("junctionZone");
    junctionZone.dataset.occupied = junctionOccupant !== undefined;
    junctionZone.dataset.reserved = junctionOwner !== null;
    junctionZone.dataset.risk = assessment.level;

    const junctionLabel = junctionOccupant
        ? `JCT · OCCUPIED ${junctionOccupant}`
        : junctionOwner
            ? `JCT · LOCKED ${junctionOwner}`
            : "JCT · FREE";
    document.getElementById("junctionDiagramLabel").textContent = junctionLabel;
}

function getTrainMovement(train) {
    const current = trains[train];

    if (current.state === 3) {
        return "Arrived at destination";
    }

    if (emergency) {
        return "Stopped — Emergency Stop";
    }

    if (current.state === 2) {
        return "In protected junction";
    }

    if (current.state === 1) {
        return "Approaching junction";
    }

    return current.route ? "Route reserved — stationary" : "Stopped";
}

function getTrainOccupancy(train) {
    const current = trains[train];

    if (current.state === 3) {
        return "Destination — clear of track";
    }

    if (current.state === 2) {
        return "Shared junction — occupied";
    }

    return `Track ${train} — occupied`;
}

function assessCollisionRisk() {
    const trainIds = ["A", "B"];
    const junctionOccupants = trainIds.filter(
        train => trains[train].state === 2
    );
    const approachingTrains = trainIds.filter(
        train => trains[train].state === 1 && trains[train].route
    );

    if (junctionOccupants.length > 1) {
        return {
            level: "danger",
            risk: "Critical conflict detected",
            explanation: "Conflicting train occupancy detected in the protected junction section. Further movement must be prevented."
        };
    }

    if (junctionOccupants.length === 1 && junctionOwner !== junctionOccupants[0]) {
        return {
            level: "danger",
            risk: "Critical conflict detected",
            explanation: `Train ${junctionOccupants[0]} occupies the protected junction without holding its interlocking reservation. Further movement must be prevented.`
        };
    }

    if (junctionOwner !== null && !trains[junctionOwner].route) {
        return {
            level: "danger",
            risk: "Critical conflict detected",
            explanation: `The junction is reserved to Train ${junctionOwner}, but its route is not active. The interlocking state is inconsistent; further movement must be prevented.`
        };
    }

    if (junctionOccupants.length === 1) {
        const occupant = junctionOccupants[0];
        const otherTrain = trainIds.find(train => train !== occupant);

        if (trains[otherTrain].state === 1 && trains[otherTrain].route) {
            return {
                level: "danger",
                risk: "Critical conflict detected",
                explanation: `Train ${occupant} occupies the protected junction while Train ${otherTrain} is approaching on a conflicting reserved route. Further movement must be prevented.`
            };
        }

        return {
            level: "caution",
            risk: "Potential conflict detected",
            explanation: `Train ${occupant} occupies the protected junction. The interlocking reservation remains held to prevent conflicting movement.`
        };
    }

    if (approachingTrains.length > 1) {
        return {
            level: "caution",
            risk: "Potential conflict detected",
            explanation: "Both trains are approaching the shared protected junction. Verify the route and occupancy conditions before authorizing further movement."
        };
    }

    if (approachingTrains.length === 1) {
        const approachingTrain = approachingTrains[0];

        return {
            level: "caution",
            risk: "Potential conflict detected",
            explanation: `Train ${approachingTrain} is approaching a shared junction. Verify Train ${approachingTrain === "A" ? "B" : "A"} remains clear before authorizing further movement.`
        };
    }

    const explanation = junctionOwner !== null
        ? `Train ${junctionOwner} holds the shared-junction reservation while stationary. No train is approaching or occupying the protected section.`
        : "No conflicting train movements detected. Both routes are clear.";

    return {
        level: "safe",
        risk: "No conflict detected",
        explanation
    };
}

function updateRiskPanel(assessment) {
    const junctionOccupied = trains.A.state === 2 || trains.B.state === 2;
    const junctionStatus = junctionOccupied
        ? "Occupied"
        : junctionOwner !== null
            ? `Reserved / locked by Train ${junctionOwner}`
            : "Free";

    ["A", "B"].forEach(train => {
        document.getElementById(`riskPosition${train}`).textContent =
            stateNames[trains[train].state];
        document.getElementById(`riskMovement${train}`).textContent =
            getTrainMovement(train);
        document.getElementById(`riskRoute${train}`).textContent =
            trains[train].route ? "Approach → shared junction → destination" : "None";
        document.getElementById(`riskOccupancy${train}`).textContent =
            getTrainOccupancy(train);
    });

    document.getElementById("riskPanel").dataset.risk = assessment.level;
    document.getElementById("safetyStatus").textContent =
        assessment.level.toUpperCase();
    document.getElementById("riskIcon").textContent =
        assessment.level === "safe" ? "✓" : assessment.level === "caution" ? "!" : "×";
    document.getElementById("riskJunctionStatus").textContent = junctionStatus;
    document.getElementById("collisionRisk").textContent = assessment.risk;
    document.getElementById("riskExplanation").textContent =
        emergency
            ? `${assessment.explanation} Emergency Stop is active; movement remains halted.`
            : assessment.explanation;

    const recommendation = emergency
        ? "Emergency Stop is active. Keep movement halted until the simulation is reset and conditions are verified."
        : assessment.level === "danger"
            ? "Activate Emergency Stop. Further movement must be prevented."
            : assessment.level === "caution"
                ? "Hold further movement until the route and occupancy conditions are verified."
                : "Normal simulated operation can continue.";

    document.getElementById("riskRecommendation").textContent = recommendation;

    if (assessment.level === "danger" && !emergency) {
        log("CRITICAL COLLISION RISK: Emergency Stop activated automatically.");
        emergencyStop();
    }
}

function setSensor(statusId, sensorId, occupied) {
    document.getElementById(statusId).textContent =
        occupied ? "OCCUPIED" : "FREE";

    const sensor = document.getElementById(sensorId);

    sensor.textContent = occupied
        ? "● SENSOR ACTIVE"
        : "● SENSOR CLEAR";

    sensor.className = occupied
        ? "sensor occupied"
        : "sensor free";
}

function toggleAuto() {
    if (emergency) {
        log("Automatic mode unavailable during emergency stop.");
        return;
    }

    if (autoRunning) {
        stopAuto();
        return;
    }

    autoRunning = true;
    document.getElementById("autoButton").textContent = "⏸ Stop Automatic Mode";
    log("Automatic scheduler started.");

    scheduleNext();

    if (autoRunning) {
        const seconds = Number(document.getElementById("speed").value);

        autoTimer = setInterval(scheduleNext, seconds * 1000);
    }
}

function scheduleNext() {
    if (emergency) {
        stopAuto();
        return;
    }

    const waiting = ["A", "B"].filter(
        train => trains[train].state < 3
    );

    if (waiting.length === 0) {
        stopAuto();
        log("All trains have reached their destinations.");
        return;
    }

    let selected = waiting.find(train => trains[train].route);

    if (!selected && junctionOwner === null) {
        selected = waiting[0];
        requestRoute(selected);
    }

    if (selected) {
        moveTrain(selected);
    }
}

function stopAuto() {
    autoRunning = false;

    if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
    }

    document.getElementById("autoButton").textContent =
        "▶ Start Automatic Mode";
}

function emergencyStop() {
    emergency = true;
    stopAuto();
    log("EMERGENCY STOP ACTIVATED. All train movement halted.");
    updateDashboard();
}

function resetSystem() {
    stopAuto();

    trains.A.state = 0;
    trains.B.state = 0;

    trains.A.route = false;
    trains.B.route = false;

    junctionOwner = null;
    collisionAttempts = 0;
    blockedMovements = 0;
    emergency = false;

    document.getElementById("log").innerHTML = "";

    log("System reset. Both trains returned to starting positions.");
    updateDashboard();
}

document.getElementById("speed").addEventListener("input", function () {
    document.getElementById("speedValue").textContent = this.value;

    if (autoRunning) {
        stopAuto();
        toggleAuto();
    }
});

log("SmartRail system initialized.");
log("Track occupancy sensors are online.");
updateDashboard();