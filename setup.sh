#!/bin/bash
set -e

echo ""
echo "  ========================================"
echo "    KIRO - Setup Script"
echo "  ========================================"
echo ""

echo "[1/4] Setting up backend..."
cd backend
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo "    Created virtual environment"
fi
source venv/bin/activate
pip install -r requirements.txt --quiet
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "    Created .env from template"
fi
echo "    Backend dependencies installed."
cd ..

echo ""
echo "[2/4] Setting up frontend..."
cd frontend
npm install --silent
echo "    Frontend dependencies installed."
cd ..

echo ""
echo "[3/4] Setup complete!"
echo ""
echo "  ========================================"
echo "    HOW TO RUN KIRO"
echo "  ========================================"
echo ""
echo "  OPTION A: Run with Docker (easiest)"
echo "    docker-compose up --build"
echo "    Then open http://localhost:5173"
echo ""
echo "  OPTION B: Run manually"
echo ""
echo "    Terminal 1 - Backend:"
echo "      cd backend"
echo "      source venv/bin/activate"
echo "      uvicorn app.main:app --reload --port 8000"
echo ""
echo "    Terminal 2 - Frontend:"
echo "      cd frontend"
echo "      npm run dev"
echo ""
echo "    Then open http://localhost:5173"
echo ""
echo "  NOTE: You need PostgreSQL and Redis running."
echo "        Or use Docker for just those:"
echo "          docker-compose up db redis"
echo "  ========================================"
echo ""
