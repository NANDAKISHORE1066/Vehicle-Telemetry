@echo off
echo ╔════════════════════════════════════════════════════════════════╗
echo ║         FINAL FRONTEND CLEANUP - Removing Directories         ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

cd /d "%~dp0"

echo Removing Frontend folder...
if exist "Frontend" (
    rmdir /s /q "Frontend"
    echo ✓ Frontend folder removed
) else (
    echo ✓ Frontend folder not found
)

echo.
echo Removing TelemetryUI folder...
if exist "TelemetryUI" (
    rmdir /s /q "TelemetryUI"
    echo ✓ TelemetryUI folder removed
) else (
    echo ✓ TelemetryUI folder not found
)

echo.
echo Removing node_modules if exists...
if exist "node_modules" (
    rmdir /s /q "node_modules"
    echo ✓ node_modules removed
) else (
    echo ✓ No node_modules found
)

echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║                    CLEANUP COMPLETE!                           ║
echo ╠════════════════════════════════════════════════════════════════╣
echo ║                                                                ║
echo ║  ✓ All frontend files removed                                 ║
echo ║  ✓ All frontend documentation removed                         ║
echo ║  ✓ All launcher scripts removed                               ║
echo ║                                                                ║
echo ║  Your solution now contains ONLY:                             ║
echo ║    - TelemetryAPI (Backend .NET 10 Web API)                   ║
echo ║    - .gitignore                                               ║
echo ║    - TelemetryAPI.slnx                                        ║
echo ║                                                                ║
echo ║  To run your backend API:                                     ║
echo ║    cd TelemetryAPI                                            ║
echo ║    dotnet run                                                 ║
echo ║                                                                ║
echo ║  Access Swagger at: https://localhost:7217/swagger            ║
echo ║                                                                ║
echo ║  After this completes, you can delete this script too.        ║
echo ║                                                                ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.
pause
