# StreetFit One-Click Runner
# This script stops any running instances and restarts both Backend and Frontend.

Write-Host "--- StreetFit Developer Startup ---" -ForegroundColor Cyan

# 1. Kill existing processes to avoid port conflicts
Write-Host "[1/3] Clearing existing processes..." -ForegroundColor Yellow
taskkill /F /IM StreetFit.exe /T 2>$null
taskkill /F /IM dotnet.exe /T 2>$null
taskkill /F /IM node.exe /T 2>$null

# 2. Start Backend in a new window
Write-Host "[2/3] Starting Backend (API) on port 5005..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "dotnet run --urls http://localhost:5005" -WorkingDirectory $PSScriptRoot

# 3. Start Frontend in a new window
Write-Host "[3/3] Starting Frontend (UI) with Auto-Browser..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ClientApp; npm run dev" -WorkingDirectory $PSScriptRoot

Write-Host "Done! Your browser should open automatically in a few seconds." -ForegroundColor Cyan
Write-Host "Keep the other terminal windows open while working." -ForegroundColor Gray
