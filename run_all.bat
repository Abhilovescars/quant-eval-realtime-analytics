@echo off
echo ============================================
echo     QuantEval - Backend + Frontend Runner
echo ============================================

echo.
echo Starting backend server...

REM --- START BACKEND IN NEW WINDOW ---
start "QuantEval Backend" cmd /k ^
"cd backend && ^
IF NOT EXIST .venv (echo Creating virtual environment... && python -m venv .venv) && ^
call .venv\Scripts\activate && ^
echo Installing dependencies... && ^
pip install -r requirements.txt && ^
echo Running backend... && ^
uvicorn app:app --reload --host 0.0.0.0 --port 8000"

echo.
echo Starting frontend server...

REM --- START FRONTEND IN NEW WINDOW ---
start "QuantEval Frontend" cmd /k ^
"cd frontend && ^
IF NOT EXIST node_modules (echo Installing frontend dependencies... && npm install) && ^
echo Starting Next.js dev server... && ^
npm run dev"

echo.
echo Both backend and frontend have been launched.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:3000
echo.
pause
