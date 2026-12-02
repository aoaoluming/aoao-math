@echo off
cd /d "%~dp0"
set PORT=4174
node scripts/serve.mjs
pause
