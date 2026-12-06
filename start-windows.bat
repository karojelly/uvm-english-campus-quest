@echo off
title UVM English: The Campus Quest
cd /d "%~dp0"
where py >nul 2>nul && (py -3 serve.py & goto :eof)
where python >nul 2>nul && (python serve.py & goto :eof)
where node >nul 2>nul && (start "" http://localhost:8080 & node server.js & goto :eof)
echo No se encontro Python ni Node.js.
echo Instala Python desde https://www.python.org/ o abre index.html directamente
echo (sin cache offline del Service Worker).
pause
