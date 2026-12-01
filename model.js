import { query } from './connection.js';

// Save a reading sent by the Arduino.
async function insertReading(lux, isIncident, severityLevel, isSimulated, sessionId) {
    const insertSql = `
        INSERT INTO readings
            (lux, is_incident, severity_level, is_simulated, recorded_at, session_id)
        VALUES
            (?, ?, ?, ?, NOW(), ?)
    `;

    return await query(insertSql, [lux, isIncident, severityLevel, isSimulated, sessionId]);
}

// Retrieve the readings for one session.
async function getReadings(sessionId, limit = "all") {
    let selectSql = `
        SELECT id, lux, is_incident, severity_level, recorded_at
        FROM readings
        WHERE session_id = ?
        ORDER BY recorded_at DESC, id DESC
    `;

    if (limit !== "all") {
        selectSql += ` LIMIT ${Number(limit)}`;
    }

    const results = await query(selectSql, [sessionId]);

    return results.reverse();
}

// Retrieve the number of incidents and average lighting for each session.
async function getSessionSummary() {
    const selectSql = `
        SELECT
            sessions.name,
            SUM(readings.is_incident) AS incident_count,
            AVG(readings.lux) AS avg_lux
        FROM sessions
        INNER JOIN readings ON readings.session_id = sessions.id
        GROUP BY sessions.id, sessions.name
        ORDER BY sessions.id ASC
    `;

    return await query(selectSql);
}

// Retrieve the number of incidents at each severity level.
async function getIncidentsBySeverity() {
    const selectSql = `
        SELECT severity_level, COUNT(*) AS incident_count
        FROM readings
        WHERE is_incident = 1
        GROUP BY severity_level
        ORDER BY severity_level ASC
    `;

    return await query(selectSql);
}

export { insertReading, getReadings, getSessionSummary, getIncidentsBySeverity };
