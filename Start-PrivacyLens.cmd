@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  py -3 -c "import sys; assert sys.version_info >= (3,10)" >nul 2>nul
  if not errorlevel 1 goto launchpy
)
python -c "import sys; assert sys.version_info >= (3,10)" >nul 2>nul
if not errorlevel 1 goto launch
if exist "..\PrivacyLens-Orbit.html" (
  start "" "..\PrivacyLens-Orbit.html"
  exit /b
)
echo Установите Python 3.10 или новее. Если у вас есть файл PrivacyLens-Orbit.html, откройте его в Chrome или Edge.
pause
exit /b 1
:launchpy
py -3 server.py
goto done
:launch
python server.py
:done
if errorlevel 1 pause
