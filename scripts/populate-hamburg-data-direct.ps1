# PowerShell script to populate Hamburg data directly via SQL
# This bypasses the backend API and inserts data directly into PostgreSQL

Write-Host "🚀 Populating Hamburg data directly into database..." -ForegroundColor Cyan
Write-Host ""

$env:PGPASSWORD = "postgres"

# Check if psql is available
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue
if (-not $psqlPath) {
    Write-Host "❌ Error: psql command not found!" -ForegroundColor Red
    Write-Host "   Please install PostgreSQL client tools or use Docker:" -ForegroundColor Yellow
    Write-Host "   docker exec -i urbo-backend-postgres psql -U postgres -d urbo < scripts/populate-hamburg-data.sql" -ForegroundColor Yellow
    exit 1
}

Write-Host "📝 Running SQL script..." -ForegroundColor Yellow

# Run the SQL script using Docker (if psql not available locally)
$dockerPsql = $false
try {
    docker ps | Select-String "urbo-backend-postgres" | Out-Null
    if ($LASTEXITCODE -eq 0) {
        $dockerPsql = $true
    }
} catch {
    $dockerPsql = $false
}

if ($dockerPsql) {
    Write-Host "Using Docker to run SQL script..." -ForegroundColor Yellow
    Get-Content "scripts/populate-hamburg-data.sql" | docker exec -i urbo-backend-postgres psql -U postgres -d urbo
} else {
    Write-Host "Using local psql..." -ForegroundColor Yellow
    $env:PGPASSWORD = "postgres"
    Get-Content "scripts/populate-hamburg-data.sql" | psql -h localhost -U postgres -d urbo
}

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Hamburg data populated successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📊 Summary:" -ForegroundColor Cyan
    Write-Host "  Events: 4"
    Write-Host "  News: 4"
    Write-Host "  Parking Areas: 3"
    Write-Host "  Citizen Services: 5"
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ Error: Failed to populate data" -ForegroundColor Red
    Write-Host "   Check that PostgreSQL is running and accessible" -ForegroundColor Yellow
    exit 1
}
