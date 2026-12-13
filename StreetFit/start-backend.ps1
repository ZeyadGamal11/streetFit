# StreetFit Backend Starter Script
# This script ensures port 5005 is free before starting the backend.

$port = 5005
Write-Host "Checking for processes on port $port..." -ForegroundColor Cyan

$conn = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -First 1
if ($conn) {
    $procId = $conn.OwningProcess
    Write-Host "Found process $procId on port $port. Terminating..." -ForegroundColor Yellow
    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 1
    Write-Host "Process terminated." -ForegroundColor Green
} else {
    Write-Host "Port $port is free." -ForegroundColor Green
}

Write-Host "Starting StreetFit Backend on http://localhost:5005..." -ForegroundColor Cyan
dotnet run
