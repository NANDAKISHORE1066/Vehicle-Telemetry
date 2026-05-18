@echo off
echo ==========================================
echo  Starting Telemetry System
echo ==========================================
echo.
echo [*] Backend + Frontend will start together
echo [*] Backend API: https://localhost:7217
echo [*] Frontend UI: https://localhost:7217/
echo [*] Swagger API: https://localhost:7217/swagger
echo.
echo Starting in 3 seconds...
timeout /t 3 /nobreak >nul

cd /d "%~dp0TelemetryAPI"
start "" "https://localhost:7217"
dotnet run

pause
