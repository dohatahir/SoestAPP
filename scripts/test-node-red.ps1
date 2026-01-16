# Test Node-RED Connection

Write-Host "=== Testing Node-RED Connection ===" -ForegroundColor Cyan
Write-Host ""

# Check container status
Write-Host "1. Checking Node-RED container..." -ForegroundColor Yellow
$status = docker ps --filter "name=node-red" --format "{{.Status}}"
Write-Host "   Status: $status" -ForegroundColor White

# Test port
Write-Host ""
Write-Host "2. Testing port 1880..." -ForegroundColor Yellow
$portTest = Test-NetConnection -ComputerName localhost -Port 1880 -InformationLevel Quiet -WarningAction SilentlyContinue
if ($portTest) {
    Write-Host "   SUCCESS: Port 1880 is open!" -ForegroundColor Green
} else {
    Write-Host "   ERROR: Port 1880 is not accessible!" -ForegroundColor Red
}

# Test HTTP connection
Write-Host ""
Write-Host "3. Testing HTTP connection..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:1880" -Method GET -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
    Write-Host "   SUCCESS: Node-RED is responding!" -ForegroundColor Green
    Write-Host "   Status Code: $($response.StatusCode)" -ForegroundColor White
    Write-Host "   Content Length: $($response.Content.Length) bytes" -ForegroundColor White
} catch {
    Write-Host "   ERROR: Cannot connect to Node-RED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Check from inside container
Write-Host ""
Write-Host "4. Testing from inside container..." -ForegroundColor Yellow
try {
    $containerTest = docker exec urbo-backend-node-red curl -s http://localhost:1880 2>&1
    if ($containerTest -like "*html*" -or $containerTest -like "*Node-RED*") {
        Write-Host "   SUCCESS: Node-RED is working inside container!" -ForegroundColor Green
    } else {
        Write-Host "   WARNING: Container test returned: $($containerTest.Substring(0, [Math]::Min(100, $containerTest.Length)))" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   ERROR: Cannot test from container" -ForegroundColor Red
}

# Check logs
Write-Host ""
Write-Host "5. Recent logs..." -ForegroundColor Yellow
$logs = docker logs urbo-backend-node-red --tail 5 2>&1
$logs | ForEach-Object { Write-Host "   $_" -ForegroundColor White }

Write-Host ""
Write-Host "=== Troubleshooting ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "If Node-RED is not accessible:" -ForegroundColor Yellow
Write-Host "1. Try: http://127.0.0.1:1880 (instead of localhost)" -ForegroundColor White
Write-Host "2. Check Windows Firewall isn't blocking port 1880" -ForegroundColor White
Write-Host "3. Restart Node-RED: docker restart urbo-backend-node-red" -ForegroundColor White
Write-Host "4. Check if another service is using port 1880" -ForegroundColor White
Write-Host "5. Try accessing from Docker host IP instead" -ForegroundColor White
