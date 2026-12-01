-- Each data collection (scenario) is a session
CREATE TABLE sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50),
    description VARCHAR(255)
);

INSERT INTO sessions
    (name, description)
VALUES
    ('Lights On', 'All room lights on'),
    ('Lamp Only', 'One lamp on'),
    ('Dim', 'Only a screen or hallway light'),
    ('Lights Off', 'All lights off');

-- Each row is one reading sent by the Arduino
-- lux: lighting level from the Modulino Light
-- is_incident: 1 if a crime incident happened, 0 if not
-- severity_level: 1 = Low, 2 = Medium, 3 = High, 0 = no incident
-- is_simulated: 1 if the Arduino generated the incident, 0 if a button was pressed
CREATE TABLE readings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lux FLOAT,
    is_incident TINYINT(1),
    severity_level INT,
    is_simulated TINYINT(1),
    recorded_at DATETIME,
    session_id INT,
    FOREIGN KEY (session_id) REFERENCES sessions(id)
);
