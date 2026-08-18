@echo off
chcp 65001 > nul
title CalK_Stroy — Инженерные калькуляторы ОВиК (Portable)

echo ======================================================================
echo    Инженерная платформа строительных калькуляторов «CalK_Stroy»
echo    (Single Source of Truth по СП / СНиП РФ)
echo ======================================================================
echo.
echo [1] Запуск автономного приложения в браузере (Offline HTML)...
echo.

if exist "%~dp0CalK_Stroy_Portable.html" (
    start "" "%~dp0CalK_Stroy_Portable.html"
) else if exist "%~dp0portable\CalK_Stroy_Portable.html" (
    start "" "%~dp0portable\CalK_Stroy_Portable.html"
) else if exist "%~dp0portable\index.html" (
    start "" "%~dp0portable\index.html"
) else (
    echo [!] Файл CalK_Stroy_Portable.html не найден. Запуск локального сервера dist...
    start "" "%~dp0dist\index.html"
)

echo Приложение успешно открыто в вашем браузере по умолчанию!
echo Вы можете использовать все калькуляторы ОВиК, графики и схемы СП/СНиП.
echo.
pause
