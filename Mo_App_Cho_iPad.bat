@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================================
echo   UNG DUNG BE VUI HOC CHO IPAD DANG CHAY!
echo   1. Tren may tinh: http://localhost:8686
echo   2. Tren Safari iPad (cung Wi-Fi):
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do echo      http://%%a:8686
echo ========================================================
start http://localhost:8686
python -m http.server 8686 --bind 0.0.0.0