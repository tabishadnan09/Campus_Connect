@echo off
echo ========================================
echo    Campus Connect - Project Runner
echo ========================================
echo.

echo [1/6] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    echo.
    pause
    exit /b 1
)
echo ✅ Node.js is installed
node --version

echo.
echo [2/6] Installing Backend Dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✅ Backend dependencies installed

echo.
echo [3/6] Installing Frontend Dependencies...
cd ../frontend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
echo ✅ Frontend dependencies installed

echo.
echo [4/6] Setting up Environment...
cd ../backend
if not exist .env (
    echo ⚠️  .env file not found. Please configure it manually.
    echo See SETUP.md for instructions.
    pause
)

echo.
echo [5/6] Starting Backend Server...
start "Backend Server" cmd /k "npm run dev"

echo.
echo [6/6] Starting Frontend Server...
cd ../frontend
start "Frontend Server" cmd /k "npm start"

echo.
echo ========================================
echo    🎉 Campus Connect is Starting!
echo ========================================
echo.
echo Backend will run on: http://localhost:5000
echo Frontend will run on: http://localhost:3000
echo.
echo Please wait for both servers to start...
echo.
echo Default Login Credentials:
echo Admin: admin@jitnagpur.edu.in / admin123
echo TnP: tnp@jitnagpur.edu.in / tnp123
echo.
echo Press any key to open the application in browser...
pause >nul
start http://localhost:3000

echo.
echo ✅ Campus Connect is running!
echo Keep this window open to keep servers running.
echo.
pause
