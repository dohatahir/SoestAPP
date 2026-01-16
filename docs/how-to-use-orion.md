# How to Use Orion Context Broker - Practical Guide

Now that Orion is fixed and working, here's how to use it!

---

## 🎯 Quick Start: Add Data to Orion

### Option 1: Via Node-RED (Automatic - Recommended)

Node-RED will automatically fetch data from external APIs and send it to Orion.

**Steps:**

1. **Make sure Node-RED is running:**
   ```bash
   # Check if Node-RED is running (usually on port 1880)
   curl http://localhost:1880
   ```

2. **Import Node-RED flows:**
   - Open Node-RED UI: `http://localhost:1880`
   - Go to Menu → Import
   - Import flows from `node-red-flows/` directory:
     - `events.json`
     - `news.json`
     - `parking.json`
     - `pois.json`
     - `citizen-services.json`
     - `waste.json`

3. **Update API URLs in flows:**
   - Edit each flow to point to your village's APIs
   - Update the HTTP request nodes with your API URLs

4. **Deploy flows:**
   - Click "Deploy" button in Node-RED
   - Flows will run automatically (based on schedule in inject nodes)

5. **Data flows automatically:**
   ```
   External API → Node-RED → Orion → Backend Scheduler → Database
   ```

---

### Option 2: Direct API to Orion (Manual)

Send data directly to Orion using HTTP requests:

#### Add an Event to Orion:

```bash
curl -X POST http://localhost:1026/v2/op/update \
  -H "Content-Type: application/json" \
  -H "Fiware-Service: soest_dataspace" \
  -H "Fiware-ServicePath: /events" \
  -d '{
    "actionType": "append",
    "entities": [
      {
        "id": "event-001",
        "type": "Event",
        "name": {
          "value": "Village Festival 2024"
        },
        "description": {
          "value": "Annual village festival"
        },
        "startDate": {
          "value": "2024-07-01T10:00:00Z"
        },
        "endDate": {
          "value": "2024-07-01T18:00:00Z"
        },
        "location": {
          "value": {
            "coordinates": [8.106, 51.571]
          }
        }
      }
    ]
  }'
```

#### Add News to Orion:

```bash
curl -X POST http://localhost:1026/v2/op/update \
  -H "Content-Type: application/json" \
  -H "Fiware-Service: soest_dataspace" \
  -H "Fiware-ServicePath: /news" \
  -d '{
    "actionType": "append",
    "entities": [
      {
        "id": "news-001",
        "type": "News",
        "title": {
          "value": "Village News"
        },
        "content": {
          "value": "News content here"
        },
        "date": {
          "value": "2024-01-15T10:00:00Z"
        }
      }
    ]
  }'
```

---

### Option 3: Via Backend API (Easiest)

Use the backend API endpoints that automatically save to database (bypasses Orion):

```bash
# Add Event
POST http://localhost:8080/v1/events/push-integration
Content-Type: application/json

{
  "title": "Village Event",
  "description": "Event description",
  "startDate": "2024-07-01T10:00:00Z",
  "endDate": "2024-07-01T18:00:00Z"
}
```

---

## 🔍 Check Data in Orion

### List All Entities:

```bash
# Get all events
curl "http://localhost:1026/v2/entities?type=Event&options=keyValues"

# Get all news
curl "http://localhost:1026/v2/entities?type=News&options=keyValues"

# Get all entities
curl "http://localhost:1026/v2/entities?options=keyValues"
```

### Get Specific Entity:

```bash
curl "http://localhost:1026/v2/entities/event-001?options=keyValues"
```

### Count Entities:

```bash
curl "http://localhost:1026/v2/entities?options=count"
```

---

## ⚙️ Enable Backend Schedulers

To automatically sync data from Orion to your database:

**File:** `urbo-cms/urbo-core/src/main/resources/application-local.properties`

```properties
# Enable schedulers (they fetch from Orion every 30 minutes)
urbo.scheduler.event.enabled=true
urbo.scheduler.news.enabled=true
urbo.scheduler.poi.enabled=true
urbo.scheduler.parking.enabled=true
urbo.scheduler.waste-collection.enabled=true
urbo.scheduler.citizen-service.enabled=true
```

**Restart backend** after changing these settings.

---

## 📊 Complete Data Flow

### Automatic Flow (Recommended):

```
1. External API (your village's API)
   ↓
2. Node-RED (fetches every 2 hours)
   ↓ Transforms to FIWARE format
3. Orion Context Broker (stores data)
   ↓
4. Backend Scheduler (fetches every 30 minutes)
   ↓ Converts to entities
5. PostgreSQL Database (your app data)
   ↓
6. Frontend App (displays data)
```

### Manual Flow:

```
1. You → Backend API → Database → Frontend App
```

---

## 🧪 Testing Steps

### Step 1: Verify Orion is Working

```bash
# Check version
curl http://localhost:1026/version

# Should return JSON with version info
```

### Step 2: Add Test Data

```bash
# Add a test event
curl -X POST http://localhost:1026/v2/op/update \
  -H "Content-Type: application/json" \
  -H "Fiware-Service: soest_dataspace" \
  -H "Fiware-ServicePath: /events" \
  -d '{
    "actionType": "append",
    "entities": [{
      "id": "test-event-001",
      "type": "Event",
      "name": {"value": "Test Event"},
      "startDate": {"value": "2024-12-31T10:00:00Z"}
    }]
  }'
```

### Step 3: Verify Data in Orion

```bash
# Check if event was added
curl "http://localhost:1026/v2/entities/test-event-001?options=keyValues"
```

### Step 4: Check Backend Syncs It

```bash
# Wait 30 minutes (or trigger scheduler manually)
# Then check database
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT title FROM event LIMIT 5;"
```

---

## 🎯 For Your New Village

### Step 1: Update Node-RED Flows

Edit `node-red-flows/events.json`:

```javascript
// Find this line (around line 407):
"url": "https://kalender-soest.de/api/kalender"

// Change to your village's API:
"url": "https://your-village-api.com/api/events"
```

### Step 2: Update Transformation Function

Edit the transformation function in Node-RED to match your API's data format.

### Step 3: Deploy and Test

1. Deploy flows in Node-RED
2. Wait for inject node to trigger (or trigger manually)
3. Check Orion for data:
   ```bash
   curl "http://localhost:1026/v2/entities?options=keyValues"
   ```

### Step 4: Enable Schedulers

Enable backend schedulers to automatically sync from Orion to database.

---

## 🔧 Useful Commands

### Check Orion Status:
```bash
docker ps --filter "name=orion"
```

### View Orion Logs:
```bash
docker logs urbo-backend-orion --tail 50
```

### Test Kong Gateway:
```bash
curl http://localhost:8000/orion/v2/version
```

### Delete Entity from Orion:
```bash
curl -X DELETE "http://localhost:1026/v2/entities/event-001"
```

### Update Entity in Orion:
```bash
curl -X PATCH "http://localhost:1026/v2/entities/event-001/attrs" \
  -H "Content-Type: application/json" \
  -H "Fiware-Service: soest_dataspace" \
  -H "Fiware-ServicePath: /events" \
  -d '{
    "name": {"value": "Updated Event Name"}
  }'
```

---

## 📝 Example: Complete Workflow

### Adding Events for Your Village:

1. **Update Node-RED flow** with your API URL
2. **Deploy flow** in Node-RED
3. **Wait for data** (or trigger manually)
4. **Check Orion:**
   ```bash
   curl "http://localhost:1026/v2/entities?type=Event&options=keyValues"
   ```
5. **Enable backend scheduler:**
   ```properties
   urbo.scheduler.event.enabled=true
   ```
6. **Restart backend**
7. **Wait 30 minutes** (or check immediately if scheduler runs)
8. **Verify in database:**
   ```bash
   docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT * FROM event;"
   ```
9. **Check in frontend app** - data should appear!

---

## 🆘 Troubleshooting

### Data not appearing in database?

1. **Check Orion has data:**
   ```bash
   curl "http://localhost:1026/v2/entities?options=keyValues"
   ```

2. **Check scheduler is enabled:**
   ```properties
   urbo.scheduler.event.enabled=true
   ```

3. **Check backend logs:**
   ```bash
   docker logs urbo-backend-spring --tail 50
   ```

4. **Manually trigger sync:**
   - Call backend API directly
   - Or wait for next scheduler run (30 minutes)

### Node-RED not sending to Orion?

1. **Check Node-RED logs** in the UI
2. **Check Orion is accessible** from Node-RED
3. **Verify authentication** (if using Keycloak)
4. **Check Node-RED environment variables**

---

## ✅ Summary

**Orion is now ready to use!**

- ✅ **Orion is running and healthy**
- ✅ **You can send data via Node-RED**
- ✅ **You can send data via direct API calls**
- ✅ **Backend can fetch from Orion**
- ✅ **Data flows: External API → Node-RED → Orion → Backend → Database**

**Next step:** Update Node-RED flows with your village's API URLs and start adding data!
