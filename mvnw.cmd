@ECHO OFF
SETLOCAL

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0.mvn\wrapper\mvnw.ps1" %*
EXIT /B %ERRORLEVEL%