# Setup

## Part 1: Database
1. Open phpMyAdmin (or your RDS database).
2. Run everything in `database.sql`. This creates `sessions` (with the 4 lighting sessions) and `readings`.

## Part 2: Node.js
1. Fill in `.env` with your database and Twilio info.
2. Run `npm install`.
3. Run `node index.js` and open `http://localhost:3000/` to check the dashboard loads.
4. Push to GitHub (`.env` and `node_modules` are ignored), then on EC2: `git clone`, `cd crime-light-iot`, `npm install`, create the `.env` there, and `pm2 start index.js`.
5. Make sure the EC2 security group allows port 3000.

## Part 3: Arduino
1. In Arduino IDE: **Tools > Manage Libraries**, install **Modulino** (Arduino_Modulino).
2. Plug the Modulino Light and Modulino Buttons into the Qwiic port (chain them).
3. Open `crime_sensor/crime_sensor.ino` and fill in `ssid`, `pass`, and `server` (your EC2 public IP).
4. Set `sessionId` for the session you're collecting (1 Lights On, 2 Lamp Only, 3 Dim, 4 Lights Off).
5. Upload and watch **Tools > Serial Monitor**.

## Part 4: Data collection
- One reading every 2 seconds, so 1,250 readings takes about 42 minutes. Let each session run about 45 minutes.
- Change `sessionId` and re-upload before each new session.
- Set up the lighting for each session before uploading: all lights, one lamp, screen/hallway only, then lights off.

## Notes
- Incidents are generated automatically by the Arduino (more often and more severe when dark). Pressing a button reports one manually: 1 = Low, 2 = Medium, 3 = High. The `is_simulated` column records which is which.
- Twilio texts you when a High severity incident happens below 50 lux, at most once every 5 minutes.
- Don't submit your real `.env`.
