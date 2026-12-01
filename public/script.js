let sessionChart;
let severityChart;
let luxChart;
let currentLimit = "all";

const severityLabels = ["Low", "Medium", "High"];

// ---------- Static Chart 1: Incidents per Session (bar) ----------

async function getSummaryData() {
    const response = await fetch("/api/summary");

    if (!response.ok) {
        throw new Error("Unable to load summary data");
    }

    return await response.json();
}

async function createSessionChart() {
    const summary = await getSummaryData();

    sessionChart = new Chart(
        document.getElementById("sessionChart"),
        {
            type: "bar",
            data: {
                labels: summary.map(row => row.name),
                datasets: [{
                    label: "Crime Incidents",
                    data: summary.map(row => Number(row.incident_count)),
                    backgroundColor: "rgba(220, 53, 69, 0.7)",
                    borderColor: "rgba(220, 53, 69, 1)",
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: "Total Incidents for Each Data Collection"
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: "Number of Incidents"
                        }
                    }
                }
            }
        }
    );
}

// ---------- Static Chart 2: Incidents by Severity (doughnut) ----------

async function getSeverityData() {
    const response = await fetch("/api/severity");

    if (!response.ok) {
        throw new Error("Unable to load severity data");
    }

    return await response.json();
}

async function createSeverityChart() {
    const severity = await getSeverityData();

    severityChart = new Chart(
        document.getElementById("severityChart"),
        {
            type: "doughnut",
            data: {
                labels: severity.map(row => severityLabels[row.severity_level - 1]),
                datasets: [{
                    label: "Incidents",
                    data: severity.map(row => Number(row.incident_count)),
                    backgroundColor: [
                        "rgba(255, 193, 7, 0.8)",
                        "rgba(253, 126, 20, 0.8)",
                        "rgba(220, 53, 69, 0.8)"
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: "Crime Incidents by Severity Level"
                    }
                }
            }
        }
    );
}

// ---------- Dynamic Chart: Lighting Level Over Time (line) ----------

async function getSensorData(limit = "all") {
    const sessionId = document.getElementById("sessionId").value;

    const response = await fetch(
        `/api/sensor?session=${sessionId}&limit=${limit}`
    );

    if (!response.ok) {
        throw new Error("Unable to load sensor data");
    }

    return await response.json();
}

async function createLuxChart() {
    const readings = await getSensorData(currentLimit);

    luxChart = new Chart(
        document.getElementById("luxChart"),
        {
            type: "line",
            data: {
                labels: readings.map(
                    row => new Date(row.recorded_at).toLocaleString()
                ),
                datasets: [{
                    label: "Lighting Level (lux)",
                    data: readings.map(row => row.lux),
                    borderColor: "rgba(54, 162, 235, 1)",
                    backgroundColor: "rgba(54, 162, 235, 0.2)",
                    borderWidth: 2,
                    tension: 0.3,
                    pointRadius: readings.map(row => row.is_incident === 1 ? 6 : 0),
                    pointBackgroundColor: "rgba(220, 53, 69, 1)"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: "Lighting Level (red points are crime incidents)"
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: "Lux"
                        }
                    }
                }
            }
        }
    );
}

async function updateLuxChart() {
    const readings = await getSensorData(currentLimit);

    luxChart.data.labels = readings.map(
        row => new Date(row.recorded_at).toLocaleString()
    );

    luxChart.data.datasets[0].data = readings.map(
        row => row.lux
    );

    luxChart.data.datasets[0].pointRadius = readings.map(
        row => row.is_incident === 1 ? 6 : 0
    );

    luxChart.update();
}

// ---------- User controls ----------

document.getElementById("sessionId")
    .addEventListener("change", () => {
        updateLuxChart().catch(console.error);
    });

document.getElementById("last10")
    .addEventListener("click", () => {
        currentLimit = "10";
        updateLuxChart().catch(console.error);
    });

document.getElementById("last25")
    .addEventListener("click", () => {
        currentLimit = "25";
        updateLuxChart().catch(console.error);
    });

document.getElementById("last100")
    .addEventListener("click", () => {
        currentLimit = "100";
        updateLuxChart().catch(console.error);
    });

document.getElementById("showAll")
    .addEventListener("click", () => {
        currentLimit = "all";
        updateLuxChart().catch(console.error);
    });

createSessionChart().catch(console.error);
createSeverityChart().catch(console.error);
createLuxChart().catch(console.error);
