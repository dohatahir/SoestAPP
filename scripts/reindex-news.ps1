# PowerShell script to reindex News entities in the search index
# This is needed when news items are created but don't appear in the mobile app

$API_BASE_URL = if ($env:API_BASE_URL) { $env:API_BASE_URL } else { "http://localhost:8080" }
$ENDPOINT = "$API_BASE_URL/v1/search-index"

Write-Host "Reindexing News entities..." -ForegroundColor Cyan
Write-Host "API Endpoint: $ENDPOINT" -ForegroundColor Gray

# Prepare the request body
$body = @{
    entityNames = @("News")
} | ConvertTo-Json

# Prepare headers
$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer YOUR_TOKEN_HERE"
}

try {
    $response = Invoke-RestMethod -Uri $ENDPOINT -Method Put -Headers $headers -Body $body -StatusCodeVariable statusCode
    
    if ($statusCode -eq 202) {
        Write-Host "✓ Success! News reindexing has been triggered." -ForegroundColor Green
        Write-Host "Note: Reindexing happens asynchronously. Wait a few seconds and refresh your mobile app." -ForegroundColor Yellow
    }
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    
    if ($statusCode -eq 401 -or $statusCode -eq 403) {
        Write-Host "✗ Error: Authentication failed. You need to:" -ForegroundColor Red
        Write-Host "  1. Get an authentication token from Keycloak" -ForegroundColor Yellow
        Write-Host "  2. Replace 'YOUR_TOKEN_HERE' in this script with your token" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "To get a token, you can use:" -ForegroundColor Cyan
        Write-Host '  $tokenResponse = Invoke-RestMethod -Uri "http://localhost:8090/realms/swcode/protocol/openid-connect/token" -Method Post -Body @{client_id="urbo-api"; username="YOUR_USERNAME"; password="YOUR_PASSWORD"; grant_type="password"} -ContentType "application/x-www-form-urlencoded"' -ForegroundColor Gray
        Write-Host '  $token = $tokenResponse.access_token' -ForegroundColor Gray
    } else {
        Write-Host "✗ Error: HTTP $statusCode" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
    }
    exit 1
}
