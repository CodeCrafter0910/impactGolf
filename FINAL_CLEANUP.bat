@echo off
cd /d "%~dp0"
echo --- ImpactGolf Final Portfolio Cleanup ---
echo.
echo This script will remove all temporary helper files and logs
echo to prepare your project for final submission and deployment.
echo.
pause

echo Cleaning up...

:: Delete temporary environment file (misnamed one)
if exist " .env.local" del " .env.local"

:: Delete log files
if exist "dev_error_log.txt" del "dev_error_log.txt"
if exist "dev_log_output.txt" del "dev_log_output.txt"

:: Delete maintenance/fix scripts
if exist "setup_project.bat" del "setup_project.bat"
if exist "run_dev.bat" del "run_dev.bat"

echo.
echo Cleanup complete! Your project is now "clean" and professional.
echo.
echo IMPORTANT: You are now ready to commit and deploy this project.
echo.
pause

:: Self-destruct
del "%~f0"
