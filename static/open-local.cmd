@echo off
setlocal
cd /d "%~dp0"
echo ConvertBox - local static server (no file upload)
echo Open http://127.0.0.1:8765 in your browser
start "" "http://127.0.0.1:8765"
python -m http.server 8765
