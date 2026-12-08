@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
title Almeria Residencial - Iniciar sitio

cd /d "%~dp0"

set "PUERTO=3000"
set "URL=http://localhost:%PUERTO%"

echo.
echo ==================================================
echo   Almeria Residencial - Saquisili, Cotopaxi
echo ==================================================
echo.

echo [1/3] Deteniendo lo que este usando el puerto %PUERTO% ...
set "ENCONTRADO="
for /f "tokens=2,5" %%a in ('netstat -aon ^| findstr LISTENING') do (
    echo %%a | findstr /r ":!PUERTO!$" >nul
    if not errorlevel 1 (
        set "ENCONTRADO=1"
        echo       - Matando PID %%b  ^(%%a^)
        taskkill /f /pid %%b >nul 2>&1
    )
)
if not defined ENCONTRADO echo       - No habia nada corriendo en el puerto %PUERTO%.
timeout /t 1 /nobreak >nul

if /i "%1"=="dev" goto dev

echo.
echo [2/3] Verificando compilacion ...
if not exist ".output\server\index.mjs" (
    echo       - No hay build. Compilando...
    call npm run build
    if errorlevel 1 (
        echo.
        echo   ERROR: fallo la compilacion. Revisa la consola.
        pause
        exit /b 1
    )
)

echo.
echo [3/3] Abriendo servidor en %URL% ...
start "" "%URL%"
start "Almeria Residencial" cmd /k "node .output\server\index.mjs"
goto fin

:dev
echo.
echo [2/3] Iniciando servidor de desarrollo (recarga automatica) ...
echo.
echo [3/3] Abriendo servidor en %URL% ...
start "" "%URL%"
start "Almeria Residencial (dev)" cmd /k "npm run dev"
goto fin

:fin
echo.
echo --------------------------------------------------
echo   Sitio disponible en:  %URL%
echo   (para detenerlo, cierra la ventana del servidor)
echo --------------------------------------------------
echo.
pause
endlocal
