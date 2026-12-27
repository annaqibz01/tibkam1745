@echo off
title TIBKAM1745 - Server Berjalan
echo ===================================================
echo Menjalankan Aplikasi TIBKAM1745...
echo Jangan tutup jendela hitam ini selama aplikasi dipakai.
echo ===================================================
echo.

:: Menunda 2 detik agar server PocketBase siap dulu
timeout /t 2 /nobreak > NUL

:: Membuka browser default ke alamat server
start http://localhost:8090

:: Menjalankan PocketBase
src-tauri\bin\pocketbase.exe serve --dir pb_data --migrationsDir pb_migrations --hooksDir pb_hooks