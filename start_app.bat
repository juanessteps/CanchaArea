@echo off
echo Starting Sports Complex Reservation System...

:: Start Backend
start "Backend Server" cmd /k "npm install && node server.js"

:: Start Frontend
cd client
start "Frontend Client" cmd /k "npm install && npm run dev"

echo System started! Check the opened windows.
pause
