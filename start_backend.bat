@echo off
echo ===================================================
echo Starting ArthaDrishti AI - ML Data Engine (FastAPI)
echo Port: 8000
echo ===================================================
cd ml-service
python -m uvicorn app.main:app --reload --port 8000
pause
