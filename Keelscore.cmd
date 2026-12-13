@echo off
REM Keelscore one-click launcher for Windows. Needs Node 18+ (https://nodejs.org).
cd /d "%~dp0"
node scripts\launch.mjs %*
pause
