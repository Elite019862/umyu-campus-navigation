@echo off
title UMYU Campus Navigation

cd /d "%~dp0"

echo Starting Campus Navigation...

start "Campus Web Server" cmd /k "npx live-server --host=0.0.0.0 --port=5500"

timeout /t 5 /nobreak >nul

echo Starting ngrok...

ngrok http --domain=facecloth-blanching-arose.ngrok-free.dev 5500

pause