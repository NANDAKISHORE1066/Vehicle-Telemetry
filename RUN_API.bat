@echo off
echo ╔════════════════════════════════════════════════════════════════╗
echo ║     Vehicle Telemetry API - Complete Setup and Run            ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

cd /d "%~dp0TelemetryAPI"

echo [STEP 1/5] Restoring NuGet packages...
echo.
dotnet restore
if %errorlevel% neq 0 (
    echo [ERROR] Failed to restore packages
    pause
    exit /b 1
)
echo ✓ Packages restored successfully
echo.

echo [STEP 2/5] Building the project...
echo.
dotnet build
if %errorlevel% neq 0 (
    echo [ERROR] Build failed
    pause
    exit /b 1
)
echo ✓ Build completed successfully
echo.

echo [STEP 3/5] Creating database migration...
echo.
dotnet ef migrations add AddAuthentication --force
echo ✓ Migration created
echo.

echo [STEP 4/5] Updating database...
echo.
dotnet ef database update
if %errorlevel% neq 0 (
    echo [ERROR] Database update failed
    pause
    exit /b 1
)
echo ✓ Database updated successfully
echo.

echo [STEP 5/5] Starting the API...
echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║                    API IS STARTING...                          ║
echo ╠════════════════════════════════════════════════════════════════╣
echo ║                                                                ║
echo ║  Swagger will open automatically in your browser               ║
echo ║                                                                ║
echo ║  URL: https://localhost:7217/swagger                           ║
echo ║                                                                ║
echo ║  First-time setup:                                             ║
echo ║  1. Use POST /api/auth/register-first-admin                    ║
echo ║  2. Create admin user                                          ║
echo ║  3. Login and get JWT token                                    ║
echo ║  4. Click Authorize button and add token                       ║
echo ║                                                                ║
echo ║  Press Ctrl+C to stop the API                                  ║
echo ║                                                                ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

dotnet run
