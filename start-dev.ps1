# AutoIntel AI — Local Development Startup Script (No Docker)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting AutoIntel AI local stack..." -ForegroundColor Cyan

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\ml-service'; .\.venv312\Scripts\uvicorn.exe main:app --host 127.0.0.1 --port 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; npm.cmd start"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm.cmd run dev"

Write-Host "Launched FastAPI (8000), Express (5000), and Vite (5173+)." -ForegroundColor Green
