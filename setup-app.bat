@echo off
REM ==========================================
REM SCRIPT UNTUK RUN APLIKASI LENGKAP
REM ==========================================
REM Jalankan script ini untuk setup dan run backend + frontend

setlocal enabledelayedexpansion

echo.
echo ╔════════════════════════════════════════╗
echo ║  SISTEM PARKIR - AUTO SETUP & RUN     ║
echo ╚════════════════════════════════════════╝
echo.

REM Check jika Node.js terinstall
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: Node.js belum terinstall!
    echo ℹ️  Download di: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js ditemukan

REM Step 1: Setup Backend
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo [1/2] Setup Backend
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

cd backend

if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo ❌ ERROR: npm install failed!
        pause
        exit /b 1
    )
)

echo ✅ Backend ready!

REM Step 2: Setup Frontend
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo [2/2] Setup Frontend
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

cd ..\frontend

if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo ❌ ERROR: npm install failed!
        pause
        exit /b 1
    )
)

echo ✅ Frontend ready!

REM Done
echo.
echo ╔════════════════════════════════════════╗
echo ║  ✅ SETUP SELESAI!                     ║
echo ╚════════════════════════════════════════╝
echo.
echo 📝 NEXT STEPS:
echo.
echo 1️⃣  Import database di phpMyAdmin:
echo    - Buka: http://localhost/phpmyadmin
echo    - Import: setup_database.sql
echo.
echo 2️⃣  Jalankan backend di Terminal 1:
echo    - cd backend
echo    - npm start
echo.
echo 3️⃣  Jalankan frontend di Terminal 2:
echo    - cd frontend
echo    - npm run dev
echo.
echo 4️⃣  Buka browser:
echo    - http://localhost:3000
echo.
echo 📚 Dokumentasi:
echo    - QUICK_START.md (start di sini)
echo    - SETUP_COMPLETE.md (detailed guide)
echo    - README.md (overview)
echo.

pause
