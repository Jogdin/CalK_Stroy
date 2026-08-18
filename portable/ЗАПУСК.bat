@echo off
chcp 65001 > nul
title CalK_Stroy — Инженерные калькуляторы ОВиК (Portable)

echo ======================================================================
echo    Инженерная платформа строительных калькуляторов «CalK_Stroy»
echo    (Single Source of Truth по СП / СНиП РФ)
echo ======================================================================
echo.
echo Открытие автономного приложения в браузере...

if exist "%~dp0CalK_Stroy_Portable.html" (
    start "" "%~dp0CalK_Stroy_Portable.html"
) else (
    start "" "%~dp0index.html"
)

echo Приложение открыто! Приятного использования.
echo.
pause
