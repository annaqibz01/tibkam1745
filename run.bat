@echo off
setlocal
cd /d "%~dp0"
title TIBKAM1745 - PocketBase Local Server

if not exist "src-tauri\bin\pocketbase.exe" (
    echo [ERROR] src-tauri\bin\pocketbase.exe not found.
    pause
    exit /b 1
)
if not exist "pb_migrations" (
    echo [ERROR] pb_migrations directory not found at repository root.
    pause
    exit /b 1
)
if not exist "pb_hooks" (
    echo [ERROR] pb_hooks directory not found at repository root.
    pause
    exit /b 1
)

echo ===================================================
echo TIBKAM1745 - Local PocketBase Server
echo Admin GUI : http://127.0.0.1:8090/_/
echo API URL   : http://127.0.0.1:8090/api/
echo Keep this window open while using the server.
echo ===================================================
echo.

if exist "pb_public" (
    src-tauri\bin\pocketbase.exe serve --http=127.0.0.1:8090 --dir pb_data --migrationsDir pb_migrations --hooksDir pb_hooks --publicDir pb_public
) else (
    src-tauri\bin\pocketbase.exe serve --http=127.0.0.1:8090 --dir pb_data --migrationsDir pb_migrations --hooksDir pb_hooks
)

set "PB_EXIT=%ERRORLEVEL%"
if not "%PB_EXIT%"=="0" (
    echo.
    echo [ERROR] PocketBase exited with code %PB_EXIT%.
    pause
    exit /b %PB_EXIT%
)
endlocal
