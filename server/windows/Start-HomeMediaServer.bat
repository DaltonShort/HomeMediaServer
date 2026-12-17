@echo off
title HomeMediaServer Web UI
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-web-ui.ps1"
pause
