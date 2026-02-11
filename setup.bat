@echo off
echo.
echo  ========================================
echo    KIRO - Setup Script (Windows)
echo  ========================================
echo.

echo [1/4] Setting up backend...
cd backend
if not exist venv (
    python -m venv venv
    echo     Created virtual environment
)
call venv\Scripts\activate.bat
pip install -r requirements.txt --quiet
if not exist .env (
    copy .env.example .env
    echo     Created .env from template
)
echo     Backend dependencies installed.
cd ..

echo.
echo [2/4] Setting up frontend...
cd frontend
call npm install --silent
echo     Frontend dependencies installed.
cd ..

echo.
echo [3/4] Setup complete!
echo.
echo  ========================================
echo    HOW TO RUN KIRO
echo  ========================================
echo.
echo  OPTION A: Run with Docker (easiest)
echo    docker-compose up --build
echo    Then open http://localhost:5173
echo.
echo  OPTION B: Run manually
echo.
echo    Terminal 1 - Backend:
echo      cd backend
echo      venv\Scripts\activate
echo      uvicorn app.main:app --reload --port 8000
echo.
echo    Terminal 2 - Frontend:
echo      cd frontend
echo      npm run dev
echo.
echo    Then open http://localhost:5173
echo.
echo  NOTE: You need PostgreSQL and Redis running.
echo        Or use Docker for just those:
echo          docker-compose up db redis
echo  ========================================
echo.
pause
