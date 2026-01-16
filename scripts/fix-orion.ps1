# Script to fix Orion Context Broker issues

Write-Host "=== Orion Context Broker Troubleshooting ===" -ForegroundColor Cyan
Write-Host ""

# Check Orion container status
Write-Host "1. Checking Orion container status..." -ForegroundColor Yellow
$orionStatus = docker ps -a --filter "name=urbo-backend-orion" --format "{{.Status}}"
Write-Host "   Orion Status: $orionStatus" -ForegroundColor White

# Check MongoDB (Orion depends on it)
Write-Host ""
Write-Host "2. Checking MongoDB (Orion dependency)..." -ForegroundColor Yellow
$mongoStatus = docker ps --filter "name=urbo-backend-mongodb" --format "{{.Status}}"
Write-Host "   MongoDB Status: $mongoStatus" -ForegroundColor White

if ($mongoStatus -notlike "*healthy*" -and $mongoStatus -notlike "*Up*") {
    Write-Host "   ERROR: MongoDB is not running!" -ForegroundColor Red
    Write-Host "   Fix: Start MongoDB first" -ForegroundColor Yellow
    Write-Host "   Command: docker start urbo-backend-mongodb" -ForegroundColor White
}

# Check Kong (API Gateway)
Write-Host ""
Write-Host "3. Checking Kong API Gateway..." -ForegroundColor Yellow
$kongStatus = docker ps --filter "name=urbo-backend-kong" --format "{{.Status}}"
Write-Host "   Kong Status: $kongStatus" -ForegroundColor White

# Test Orion via Kong
Write-Host ""
Write-Host "4. Testing Orion via Kong (port 8000)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/orion/v2/version" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   SUCCESS: Orion is accessible via Kong!" -ForegroundColor Green
    Write-Host "   Response: $($response.Content)" -ForegroundColor White
} catch {
    Write-Host "   ERROR: Cannot reach Orion via Kong" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test direct Orion connection
Write-Host ""
Write-Host "5. Testing direct Orion connection (port 1026)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:1026/version" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   SUCCESS: Orion is accessible directly!" -ForegroundColor Green
    Write-Host "   Response: $($response.Content)" -ForegroundColor White
} catch {
    Write-Host "   WARNING: Cannot reach Orion directly (this is OK if using Kong)" -ForegroundColor Yellow
}

# Check Orion logs for errors
Write-Host ""
Write-Host "6. Checking Orion logs for errors..." -ForegroundColor Yellow
$orionLogs = docker logs urbo-backend-orion --tail 20 2>&1
if ($orionLogs -match "error|Error|ERROR|exception|Exception|EXCEPTION|failed|Failed|FAILED") {
    Write-Host "   Found errors in logs:" -ForegroundColor Red
    $orionLogs | Select-String -Pattern "error|Error|ERROR|exception|Exception|EXCEPTION|failed|Failed|FAILED" | ForEach-Object {
        Write-Host "   $_" -ForegroundColor Red
    }
} else {
    Write-Host "   No obvious errors in recent logs" -ForegroundColor Green
}

# Provide fix suggestions
Write-Host ""
Write-Host "=== Fix Suggestions ===" -ForegroundColor Cyan
Write-Host ""

if ($orionStatus -like "*Restarting*" -or $orionStatus -like "*Exited*") {
    Write-Host "Orion is not running properly. Try these fixes:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Option 1: Restart Orion container" -ForegroundColor Cyan
    Write-Host "   docker restart urbo-backend-orion" -ForegroundColor White
    Write-Host ""
    Write-Host "Option 2: Recreate Orion container" -ForegroundColor Cyan
    Write-Host "   cd urbo-cms/backend/docker" -ForegroundColor White
    Write-Host "   docker-compose stop orion" -ForegroundColor White
    Write-Host "   docker-compose rm -f orion" -ForegroundColor White
    Write-Host "   docker-compose up -d orion" -ForegroundColor White
    Write-Host ""
    Write-Host "Option 3: Check MongoDB connection" -ForegroundColor Cyan
    Write-Host "   docker exec urbo-backend-mongodb mongosh --eval 'db.adminCommand(\"ping\")'" -ForegroundColor White
    Write-Host ""
    Write-Host "Option 4: View full Orion logs" -ForegroundColor Cyan
    Write-Host "   docker logs urbo-backend-orion" -ForegroundColor White
}

Write-Host ""
Write-Host "=== Backend Configuration ===" -ForegroundColor Cyan
Write-Host "Your backend is configured to use:" -ForegroundColor Yellow
Write-Host "  - Kong Gateway: http://localhost:8000/orion" -ForegroundColor White
Write-Host "  - Direct Orion: http://localhost:1026 (if Kong not working)" -ForegroundColor White
Write-Host ""
Write-Host "If Kong is working, you can use Kong URLs in application-local.properties:" -ForegroundColor Yellow
Write-Host "  orion.api.event.url=http://localhost:8000/orion/v2/entities?options=keyValues" -ForegroundColor White
