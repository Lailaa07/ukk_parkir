#!/bin/bash

# ==========================================
# SCRIPT UNTUK RUN APLIKASI LENGKAP (Linux/Mac)
# ==========================================

echo ""
echo "╔════════════════════════════════════════╗"
echo "║  SISTEM PARKIR - AUTO SETUP & RUN     ║"
echo "╚════════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null
then
    echo "❌ ERROR: Node.js belum terinstall!"
    echo "ℹ️  Download di: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js ditemukan"

# Step 1: Setup Backend
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "[1/2] Setup Backend"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

cd backend

if [ ! -d "node_modules" ]
then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]
    then
        echo "❌ ERROR: npm install failed!"
        exit 1
    fi
fi

echo "✅ Backend ready!"

# Step 2: Setup Frontend
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "[2/2] Setup Frontend"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

cd ../frontend

if [ ! -d "node_modules" ]
then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]
    then
        echo "❌ ERROR: npm install failed!"
        exit 1
    fi
fi

echo "✅ Frontend ready!"

# Done
echo ""
echo "╔════════════════════════════════════════╗"
echo "║  ✅ SETUP SELESAI!                     ║"
echo "╚════════════════════════════════════════╝"
echo ""
echo "📝 NEXT STEPS:"
echo ""
echo "1️⃣  Import database di phpMyAdmin:"
echo "    - Buka: http://localhost/phpmyadmin"
echo "    - Import: setup_database.sql"
echo ""
echo "2️⃣  Jalankan backend di Terminal 1:"
echo "    - cd backend"
echo "    - npm start"
echo ""
echo "3️⃣  Jalankan frontend di Terminal 2:"
echo "    - cd frontend"
echo "    - npm run dev"
echo ""
echo "4️⃣  Buka browser:"
echo "    - http://localhost:3000"
echo ""
echo "📚 Dokumentasi:"
echo "    - QUICK_START.md (start di sini)"
echo "    - SETUP_COMPLETE.md (detailed guide)"
echo "    - README.md (overview)"
echo ""
