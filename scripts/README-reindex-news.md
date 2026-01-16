# Reindex News Items

## Problem
When you create a new news item in the CMS, it might not appear in the mobile app at `localhost:4200` because:

1. **The mobile app uses the search index (Meilisearch)**, not the database directly
2. News items need to be indexed in Meilisearch to appear in the app
3. Automatic indexing via `SearchIndexEntityListener` might have failed or not completed

## Solution

### Quick Fix: Reindex News Items

Use one of the provided scripts to manually trigger reindexing:

#### Option 1: Using Node.js (Recommended)
```bash
# First, get an authentication token from Keycloak
TOKEN=$(curl -X POST 'http://localhost:8090/realms/swcode/protocol/openid-connect/token' \
  -d 'client_id=urbo-api' \
  -d 'username=YOUR_USERNAME' \
  -d 'password=YOUR_PASSWORD' \
  -d 'grant_type=password' | jq -r '.access_token')

# Then reindex
node scripts/reindex-news.js --token "$TOKEN"
```

#### Option 2: Using PowerShell (Windows)
```powershell
# Get token
$tokenResponse = Invoke-RestMethod -Uri "http://localhost:8090/realms/swcode/protocol/openid-connect/token" `
  -Method Post `
  -Body @{
    client_id = "urbo-api"
    username = "YOUR_USERNAME"
    password = "YOUR_PASSWORD"
    grant_type = "password"
  } `
  -ContentType "application/x-www-form-urlencoded"

# Update the script with your token, then run:
.\scripts\reindex-news.ps1
```

#### Option 3: Using cURL
```bash
# Get token first
TOKEN=$(curl -X POST 'http://localhost:8090/realms/swcode/protocol/openid-connect/token' \
  -d 'client_id=urbo-api' \
  -d 'username=YOUR_USERNAME' \
  -d 'password=YOUR_PASSWORD' \
  -d 'grant_type=password' | jq -r '.access_token')

# Reindex
curl -X PUT 'http://localhost:8080/v1/search-index' \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"entityNames": ["News"]}'
```

### Alternative: Use the CMS Admin Panel

If you have access to the CMS admin panel:
1. Navigate to the Admin section
2. Go to "Reindex" page
3. Select "News" from the list
4. Click "Reindex Selected"

## Verify the Fix

After reindexing:
1. Wait 5-10 seconds for indexing to complete
2. Refresh your mobile app at `localhost:4200`
3. The new news item should now appear

## Other Things to Check

### 1. Check if News Item is Visible
The news item must have `visible = true` to appear in the search results. Check in the database:
```sql
SELECT id, title, visible FROM news WHERE id = 'YOUR_NEWS_ID';
```

### 2. Verify Meilisearch is Running
The search service should be running on `localhost:7700`. Check:
```bash
curl http://localhost:7700/health
```

### 3. Check Backend Logs
Look for errors related to search indexing in your backend logs. The `SearchIndexEntityListener` should automatically index news when saved.

## Why This Happens

The architecture uses:
- **Database**: Stores news items (PostgreSQL)
- **Search Index**: Meilisearch indexes news for fast searching
- **Mobile App**: Queries the search index, not the database

When a news item is created:
1. It's saved to the database ✓
2. `SearchIndexEntityListener` should trigger indexing ✓
3. But indexing might fail silently or not complete ✗

Manual reindexing forces all news items to be re-indexed, fixing the issue.

## Prevention

To prevent this in the future:
1. Monitor backend logs for indexing errors
2. Ensure Meilisearch service is always running
3. Consider adding a health check endpoint for the search index
4. Add retry logic for failed indexing operations
