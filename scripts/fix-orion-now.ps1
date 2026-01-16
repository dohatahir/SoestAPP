# Quick fix script for Orion

Write-Host "=== Fixing Orion Context Broker ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop and remove Orion
Write-Host "1. Stopping and removing Orion..." -ForegroundColor Yellow
docker stop urbo-backend-orion 2>&1 | Out-Null
docker rm urbo-backend-orion 2>&1 | Out-Null

# Step 2: Verify MongoDB is running
Write-Host ""
Write-Host "2. Checking MongoDB..." -ForegroundColor Yellow
$mongoStatus = docker ps --filter "name=urbo-backend-mongodb" --format "{{.Status}}"
if ($mongoStatus -like "*healthy*" -or $mongoStatus -like "*Up*") {
    Write-Host "   MongoDB is running: $mongoStatus" -ForegroundColor Green
} else {
    Write-Host "   MongoDB is NOT running! Starting it..." -ForegroundColor Red
    cd urbo-cms/backend/docker
    docker-compose up -d mongo
    Write-Host "   Waiting for MongoDB to be healthy..." -ForegroundColor Yellow
    Start-Sleep -Seconds 15
}

# Step 3: Recreate Orion with proper command
Write-Host ""
Write-Host "3. Recreating Orion..." -ForegroundColor Yellow
cd urbo-cms/backend/docker
docker-compose up -d orion

# Step 4: Wait and check
Write-Host ""
Write-Host "4. Waiting for Orion to start (30 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Step 5: Check status
Write-Host ""
Write-Host "5. Checking Orion status..." -ForegroundColor Yellow
$orionStatus = docker ps --filter "name=urbo-backend-orion" --format "{{.Status}}"
Write-Host "   Orion Status: $orionStatus" -ForegroundColor White

if ($orionStatus -like "*Up*" -and $orionStatus -notlike "*Restarting*") {
    Write-Host ""
    Write-Host "   SUCCESS! Orion is running!" -ForegroundColor Green
    
    # Test connection
    Write-Host ""
    Write-Host "6. Testing Orion connection..." -ForegroundColor Yellow
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:1026/version" -Method GET -TimeoutSec 5 -ErrorAction Stop
        Write-Host "   SUCCESS: Orion is responding!" -ForegroundColor Green
        Write-Host "   Response: $($response.Content)" -ForegroundColor White
    } catch {
        Write-Host "   WARNING: Orion is running but not responding yet" -ForegroundColor Yellow
        Write-Host "   Wait a bit longer and try: curl http://localhost:1026/version" -ForegroundColor White
    }
} else {
    Write-Host ""
    Write-Host "   ERROR: Orion is still not working" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Check logs:" -ForegroundColor Yellow
    Write-Host "   docker logs urbo-backend-orion" -ForegroundColor White
    Write-Host ""
    Write-Host "   Try alternative: Use direct MongoDB connection" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Done ===" -ForegroundColor Cyan
