# Database Viewing Helper Script
# This script provides various ways to view the PostgreSQL database

Write-Host "=== PostgreSQL Database Connection Info ===" -ForegroundColor Green
Write-Host "Host: localhost" -ForegroundColor Yellow
Write-Host "Port: 5432" -ForegroundColor Yellow
Write-Host "Database: urbo (or keycloak)" -ForegroundColor Yellow
Write-Host "Username: postgres" -ForegroundColor Yellow
Write-Host "Password: postgres" -ForegroundColor Yellow
Write-Host ""

# Check if container is running
$containerRunning = docker ps --filter "name=urbo-backend-postgres" --format "{{.Names}}"
if (-not $containerRunning) {
    Write-Host "ERROR: PostgreSQL container is not running!" -ForegroundColor Red
    Write-Host "Start it with: cd urbo-cms/backend/docker && docker-compose up -d urbo-cms-postgres" -ForegroundColor Yellow
    exit 1
}

Write-Host "=== Available Commands ===" -ForegroundColor Green
Write-Host ""
Write-Host "1. List all tables:" -ForegroundColor Cyan
Write-Host "   docker exec urbo-backend-postgres psql -U postgres -d urbo -c `"\dt`"" -ForegroundColor White
Write-Host ""
Write-Host "2. List all databases:" -ForegroundColor Cyan
Write-Host "   docker exec urbo-backend-postgres psql -U postgres -c `"\l`"" -ForegroundColor White
Write-Host ""
Write-Host "3. View table structure (replace TABLE_NAME):" -ForegroundColor Cyan
Write-Host "   docker exec urbo-backend-postgres psql -U postgres -d urbo -c `"\d TABLE_NAME`"" -ForegroundColor White
Write-Host ""
Write-Host "4. Query data (replace TABLE_NAME):" -ForegroundColor Cyan
Write-Host "   docker exec urbo-backend-postgres psql -U postgres -d urbo -c `"SELECT * FROM TABLE_NAME LIMIT 10;`"" -ForegroundColor White
Write-Host ""
Write-Host "5. Count rows in a table:" -ForegroundColor Cyan
Write-Host "   docker exec urbo-backend-postgres psql -U postgres -d urbo -c `"SELECT COUNT(*) FROM TABLE_NAME;`"" -ForegroundColor White
Write-Host ""
Write-Host "6. Interactive psql session (requires winpty on Windows):" -ForegroundColor Cyan
Write-Host "   winpty docker exec -it urbo-backend-postgres psql -U postgres -d urbo" -ForegroundColor White
Write-Host ""
Write-Host "=== GUI Tools ===" -ForegroundColor Green
Write-Host ""
Write-Host "You can also use GUI tools with these connection details:" -ForegroundColor Yellow
Write-Host "  - pgAdmin (https://www.pgadmin.org/)" -ForegroundColor White
Write-Host "  - DBeaver (https://dbeaver.io/)" -ForegroundColor White
Write-Host "  - DataGrip (https://www.jetbrains.com/datagrip/)" -ForegroundColor White
Write-Host "  - TablePlus (https://tableplus.com/)" -ForegroundColor White
Write-Host ""
Write-Host "=== Quick Examples ===" -ForegroundColor Green
Write-Host ""
Write-Host "View all users:" -ForegroundColor Cyan
Write-Host "   docker exec urbo-backend-postgres psql -U postgres -d urbo -c `"SELECT * FROM users;`"" -ForegroundColor White
Write-Host ""
Write-Host "View all categories:" -ForegroundColor Cyan
Write-Host "   docker exec urbo-backend-postgres psql -U postgres -d urbo -c `"SELECT * FROM category;`"" -ForegroundColor White
Write-Host ""
Write-Host "View all POIs:" -ForegroundColor Cyan
Write-Host "   docker exec urbo-backend-postgres psql -U postgres -d urbo -c `"SELECT * FROM poi LIMIT 10;`"" -ForegroundColor White
