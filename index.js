import 'dotenv/config';
import express from 'express';
import { insertReading, getReadings, getSessionSummary, getIncidentsBySeverity } from './model.js';
import { sendTextMessage } from './twilio.js';

//Setup defaults for script
const app = express();
app.use(express.json());
app.use(express.static("public"));

// Automation settings
const DARK_LIMIT = 50;
const HIGH_SEVERITY = 3;
const ALERT_COOLDOWN = 5 * 60 * 1000;

let lastAlertTime = 0;
let alertInProgress = false;

//Webpage (data dashboard)
app.get("/", (req, res) => {
    res.sendFile("index.html", { root: "public" });
});

// Arduino sends sensor data here and it is saved to the database
app.post("/api/sensor", async (req, res) => {
    const lux = req.body.lux;
    const isIncident = req.body.is_incident;
    const severityLevel = req.body.severity_level;
    const isSimulated = req.body.is_simulated;
    const sessionId = req.body.session_id;

    if (
        typeof lux !== "number" ||
        !Number.isFinite(lux) ||
        ![0, 1].includes(isIncident) ||
        ![0, 1, 2, 3].includes(severityLevel) ||
        ![0, 1].includes(isSimulated) ||
        ![1, 2, 3, 4].includes(sessionId)
    ) {
        return res.status(400).json({
            error: "Invalid sensor data"
        });
    }

    console.log("Sensor data:", req.body);

    try {
        await insertReading(lux, isIncident, severityLevel, isSimulated, sessionId);
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Unable to save sensor data"
        });
    }

    // Send a text when a high severity incident happens in low light
    const now = Date.now();
    let alert = "not needed";

    if (
        isIncident === 1 &&
        severityLevel === HIGH_SEVERITY &&
        lux < DARK_LIMIT
    ) {
        if (alertInProgress || now - lastAlertTime < ALERT_COOLDOWN) {
            alert = "cooldown";
        } else {
            alertInProgress = true;

            try {
                await sendTextMessage(process.env.MY_PHONE_NUMBER);
                lastAlertTime = Date.now();
                alert = "sent";
            } catch (error) {
                console.error("SMS error:", error.message);
                alert = "failed";
            } finally {
                alertInProgress = false;
            }
        }
    }

    res.json({
        message: "Sensor data received",
        alert: alert
    });
});

// Dashboard: readings for one session (line chart)
app.get("/api/sensor", async (req, res) => {
    try {
        const allowedLimits = ["10", "25", "100", "all"];
        const allowedSessions = ["1", "2", "3", "4"];
        const limit = req.query.limit || "all";
        const sessionId = req.query.session || "1";

        if (!allowedLimits.includes(limit)) {
            return res.status(400).json({
                error: "Invalid limit"
            });
        }

        if (!allowedSessions.includes(sessionId)) {
            return res.status(400).json({
                error: "Invalid session"
            });
        }

        const results = await getReadings(Number(sessionId), limit);

        res.json(results);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Unable to retrieve sensor data"
        });
    }
});

// Dashboard: incidents and average lighting per session (bar chart)
app.get("/api/summary", async (req, res) => {
    try {
        const results = await getSessionSummary();

        res.json(results);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Unable to retrieve summary data"
        });
    }
});

// Dashboard: incidents by severity (doughnut chart)
app.get("/api/severity", async (req, res) => {
    try {
        const results = await getIncidentsBySeverity();

        res.json(results);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Unable to retrieve severity data"
        });
    }
});

// Send a crime alert text to the phone number in the request
app.post("/api/alert", async (req, res) => {
    const to = req.body.to;

    if (typeof to !== "string" || !to.startsWith("+")) {
        return res.status(400).json({
            success: false,
            message: "Invalid phone number"
        });
    }

    try {
        await sendTextMessage(to);

        res.json({
            success: true,
            message: "Crime alert sent."
        });
    } catch (error) {
        console.error("SMS error:", error.message);

        res.status(500).json({
            success: false,
            message: "Crime alert failed to send."
        });
    }
});

app.listen(process.env.PORT || 3000, () => {
    console.log("Server running on port " + (process.env.PORT || 3000));
});