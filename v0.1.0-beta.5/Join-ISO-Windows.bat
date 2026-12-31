@echo off
cd /d "%~dp0"
copy /b "WolmutiBackup_0.1.0-beta.5_x64.iso.001"+"WolmutiBackup_0.1.0-beta.5_x64.iso.002"+"WolmutiBackup_0.1.0-beta.5_x64.iso.003"+"WolmutiBackup_0.1.0-beta.5_x64.iso.004"+"WolmutiBackup_0.1.0-beta.5_x64.iso.005"+"WolmutiBackup_0.1.0-beta.5_x64.iso.006"+"WolmutiBackup_0.1.0-beta.5_x64.iso.007"+"WolmutiBackup_0.1.0-beta.5_x64.iso.008"+"WolmutiBackup_0.1.0-beta.5_x64.iso.009"+"WolmutiBackup_0.1.0-beta.5_x64.iso.010"+"WolmutiBackup_0.1.0-beta.5_x64.iso.011" "WolmutiBackup_0.1.0-beta.5_x64.iso"
if errorlevel 1 (echo ERRORE: servono tutte le parti in questa cartella / ERROR: all parts must be in this folder) else (echo Fatto / Done)
pause
