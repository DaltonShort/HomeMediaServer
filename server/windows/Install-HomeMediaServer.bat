@echo off
title HomeMediaServer Setup
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-server.ps1"
if errorlevel 1 pause
