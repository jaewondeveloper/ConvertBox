@echo off
setlocal EnableExtensions
chcp 65001 >nul 2>&1
set PYTHONIOENCODING=utf-8
set "ROOT=%~dp0"
cd /d "%ROOT%"

set "PY=%ROOT%.venv\Scripts\python.exe"
if not exist "%PY%" (
  echo [ConvertBox] 가상환경이 없습니다. 최초 1회 설정:
  echo   python -m venv .venv
  echo   .venv\Scripts\pip install -r requirements.txt
  echo.
  set "PY=python"
)

"%PY%" -m app.cli %*
exit /b %ERRORLEVEL%
