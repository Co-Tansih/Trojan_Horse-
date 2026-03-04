@echo off
set REGKEY=HKCU\Software\Google\Chrome\NativeMessagingHosts\com.ti.security_sandbox

REM Get the path to this script's directory
set DIR=%~dp0

REM Write the full path to the json manifest into the registry
REG ADD "%REGKEY%" /ve /t REG_SZ /d "%DIR%com.ti.security_sandbox.json" /f

echo Native Messaging Host Installed Successfully.
pause
