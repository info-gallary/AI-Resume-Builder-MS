@echo off
title ResumeAI - Stopping All Services
echo ============================================
echo    Stopping ResumeAI Services
echo ============================================
echo.

echo [*] Stopping Java services...
taskkill /f /fi "WINDOWTITLE eq ResumeAI*" >nul 2>&1

echo [*] Stopping any remaining Java processes on ports 8080-8082...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8080 :8081 :8082" ^| findstr "LISTENING"') do (
    taskkill /f /pid %%a >nul 2>&1
)

echo [*] Stopping React dev server...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173" ^| findstr "LISTENING"') do (
    taskkill /f /pid %%a >nul 2>&1
)

echo.
echo [OK] All services stopped.
pause
