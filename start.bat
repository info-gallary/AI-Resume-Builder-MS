@echo off
title ResumeAI - Starting All Services
color 0A

echo ============================================
echo    ResumeAI - AI-Powered Resume Builder
echo ============================================
echo.

:: Set Maven path
set MAVEN_HOME=%~dp0tools\apache-maven-3.9.6
set PATH=%MAVEN_HOME%\bin;%PATH%

:: Load .env file
if exist "%~dp0.env" (
    echo [*] Loading .env file...
    for /f "usebackq tokens=1,* delims==" %%a in ("%~dp0.env") do (
        if not "%%a"=="" (
            if not "%%a:~0,1%"=="#" (
                set "%%a=%%b"
            )
        )
    )
    echo [OK] Environment variables loaded
) else (
    echo [!] WARNING: .env file not found! AI features won't work.
    echo [!] Create a .env file with GROQ_API_KEY=your-key
)
echo.

:: Check Java
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [X] Java is not installed! Please install Java 21+
    pause
    exit /b 1
)
echo [OK] Java found

:: Check Maven
call mvn --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [X] Maven not found in tools directory!
    pause
    exit /b 1
)
echo [OK] Maven found
echo.

:: Build all services first
echo ============================================
echo    Building Services (first run may take a few minutes)
echo ============================================
echo.

echo [1/3] Building Resume Service...
cd /d "%~dp0resume-service"
call mvn clean package -DskipTests -q
if %errorlevel% neq 0 (
    echo [X] Resume Service build failed!
    pause
    exit /b 1
)
echo [OK] Resume Service built
echo.

echo [2/3] Building AI Service...
cd /d "%~dp0ai-service"
call mvn clean package -DskipTests -q
if %errorlevel% neq 0 (
    echo [X] AI Service build failed!
    pause
    exit /b 1
)
echo [OK] AI Service built
echo.

echo [3/3] Building API Gateway...
cd /d "%~dp0api-gateway"
call mvn clean package -DskipTests -q
if %errorlevel% neq 0 (
    echo [X] API Gateway build failed!
    pause
    exit /b 1
)
echo [OK] API Gateway built
echo.

:: Start services
echo ============================================
echo    Starting All Services
echo ============================================
echo.

echo [*] Starting Resume Service on port 8081...
cd /d "%~dp0resume-service"
start "ResumeAI - Resume Service (8081)" java -jar target\resume-service-1.0.0.jar

timeout /t 5 /nobreak >nul

echo [*] Starting AI Service on port 8082...
cd /d "%~dp0ai-service"
start "ResumeAI - AI Service (8082)" java -jar target\ai-service-1.0.0.jar --groq.api.key=%GROQ_API_KEY%

timeout /t 5 /nobreak >nul

echo [*] Starting API Gateway on port 8080...
cd /d "%~dp0api-gateway"
start "ResumeAI - API Gateway (8080)" java -jar target\api-gateway-1.0.0.jar

timeout /t 3 /nobreak >nul

:: Start React frontend
echo [*] Starting React Frontend on port 5173...
cd /d "%~dp0resume-frontend"
start "ResumeAI - Frontend (5173)" cmd /c "npm run dev"

echo.
echo ============================================
echo    All Services Started!
echo ============================================
echo.
echo    Frontend:       http://localhost:5173
echo    API Gateway:    http://localhost:8080
echo    Resume Service: http://localhost:8081
echo    AI Service:     http://localhost:8082
echo.
echo    Close this window or press Ctrl+C to stop.
echo ============================================
echo.
pause
