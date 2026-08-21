@echo off
echo ========================================
echo Smart EMR & Diagnostic Assistant
echo ========================================
echo.

REM Check if .env exists
if not exist .env (
    echo [ERROR] .env file not found!
    echo Please copy .env.example to .env and add your GEMINI_API_KEY
    echo.
    echo Run: copy .env.example .env
    echo Then edit .env and add your API key
    pause
    exit /b 1
)

echo [INFO] Starting server...
echo [INFO] API will be available at: http://localhost:8000
echo [INFO] API Documentation: http://localhost:8000/docs
echo.

python run.py
