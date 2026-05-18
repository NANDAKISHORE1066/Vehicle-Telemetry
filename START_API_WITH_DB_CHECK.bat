@echo off
echo ========================================
echo  Vehicle Telemetry API - Complete Setup
echo ========================================
echo.

cd /d "%~dp0TelemetryAPI"

echo [1/3] Checking SQL Server LocalDB...
sqllocaldb info mssqllocaldb >nul 2>&1
if %errorlevel% neq 0 (
    echo Creating LocalDB instance...
    sqllocaldb create mssqllocaldb
    sqllocaldb start mssqllocaldb
) else (
    echo Starting LocalDB instance...
    sqllocaldb start mssqllocaldb >nul 2>&1
)
echo.

echo [2/3] Applying Database Migrations...
dotnet ef database update
if %errorlevel% neq 0 (
    echo ERROR: Failed to apply migrations!
    echo Please check your SQL Server connection.
    pause
    exit /b 1
)
echo.

echo [3/3] Starting API Server...
echo.
echo ========================================
echo  Backend API: https://localhost:7217
echo  Frontend:    https://localhost:7217/
echo  Swagger:     https://localhost:7217/swagger
echo ========================================
echo.
dotnet run
pause
