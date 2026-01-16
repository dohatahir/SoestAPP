#!/bin/bash

# Script to reindex News entities in the search index
# This is needed when news items are created but don't appear in the mobile app

API_BASE_URL="${API_BASE_URL:-http://localhost:8080}"
ENDPOINT="${API_BASE_URL}/v1/search-index"

echo "Reindexing News entities..."
echo "API Endpoint: $ENDPOINT"

# Check if curl is available
if ! command -v curl &> /dev/null; then
    echo "Error: curl is not installed. Please install curl to use this script."
    exit 1
fi

# Make the PUT request to reindex News entities
response=$(curl -s -w "\n%{http_code}" -X PUT "$ENDPOINT" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"entityNames": ["News"]}')

# Extract HTTP status code (last line)
http_code=$(echo "$response" | tail -n1)
# Extract response body (all but last line)
body=$(echo "$response" | head -n-1)

if [ "$http_code" -eq 202 ]; then
    echo "✓ Success! News reindexing has been triggered."
    echo "Note: Reindexing happens asynchronously. Wait a few seconds and refresh your mobile app."
elif [ "$http_code" -eq 401 ] || [ "$http_code" -eq 403 ]; then
    echo "✗ Error: Authentication failed. You need to:"
    echo "  1. Get an authentication token from Keycloak"
    echo "  2. Replace 'YOUR_TOKEN_HERE' in this script with your token"
    echo ""
    echo "To get a token, you can use:"
    echo "  curl -X POST 'http://localhost:8090/realms/swcode/protocol/openid-connect/token' \\"
    echo "    -d 'client_id=urbo-api' \\"
    echo "    -d 'username=YOUR_USERNAME' \\"
    echo "    -d 'password=YOUR_PASSWORD' \\"
    echo "    -d 'grant_type=password'"
    exit 1
else
    echo "✗ Error: HTTP $http_code"
    echo "Response: $body"
    exit 1
fi
