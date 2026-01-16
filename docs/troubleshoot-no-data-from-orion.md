# Troubleshoot: No New Data from Orion

## 🔍 Diagnosis Steps

### Step 1: Check Orion Has Data

```powershell
# Check entities in Orion
Invoke-WebRequest -Uri "http://localhost:1026/v2/entities?options=keyValues&limit=10" -UseBasicParsing
```

**Expected:** Should return JSON with entities
**If empty:** Node-RED hasn't sent data yet

---

### Step 2: Check Node-RED is Sending Data

#### Check Node-RED is Running:

```powershell
docker ps --filter "name=node-red"
```

#### Check Node-RED Logs:

```powershell
docker logs urbo-backend-node-red --tail 50
```

Look for:
- ✅ `statusCode: 204` - Success
- ❌ `ECONNREFUSED` - Connection error
- ❌ `EPROTO` - SSL/TLS error

#### Manually Trigger a Flow:

1. Open Node-RED: http://127.0.0.1:1880
2. Go to Events flow
3. Click the inject node (blue button)
4. Check debug panel for `statusCode: 204`

---

### Step 3: Check Backend Schedulers

#### Check if Schedulers are Enabled:

```powershell
Select-String -Path "urbo-cms/backend/urbo-core/src/main/resources/application-local.properties" -Pattern "scheduler.*enabled"
```

**Should show:**
```
urbo.scheduler.event.enabled=true
urbo.scheduler.news.enabled=true
urbo.scheduler.poi.enabled=true
```

**If `false`:** Enable them!

#### Check Backend Logs:

```powershell
# If backend is running locally
# Check console output for scheduler activity

# If backend is in Docker
docker logs urbo-backend-spring --tail 100 | Select-String -Pattern "scheduler|Scheduled|getAndCreate"
```

Look for:
- `EventsScheduler - Fetching events from Orion`
- `EventsScheduler - Saved X events to database`

---

### Step 4: Check Database

```powershell
# Count records
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM news;"
```

**If counts aren't increasing:** Schedulers aren't running or not fetching from Orion

---

## 🔧 Common Issues & Fixes

### Issue 1: Orion is Empty

**Problem:** Node-RED hasn't sent data to Orion

**Fix:**
1. Open Node-RED: http://127.0.0.1:1880
2. Check flows are deployed (click "Deploy" button)
3. Click inject nodes to trigger flows
4. Check debug panel for errors
5. Verify `SC_ORION_SERVER` environment variable is correct

---

### Issue 2: Schedulers are Disabled

**Problem:** Backend schedulers are set to `enabled=false`

**Fix:**
1. Edit `urbo-cms/backend/urbo-core/src/main/resources/application-local.properties`
2. Change all `enabled=false` to `enabled=true`:
   ```properties
   urbo.scheduler.event.enabled=true
   urbo.scheduler.news.enabled=true
   urbo.scheduler.poi.enabled=true
   urbo.scheduler.parking.enabled=true
   urbo.scheduler.waste-collection.enabled=true
   urbo.scheduler.citizen-service.enabled=true
   ```
3. Restart backend:
   ```powershell
   # If running locally: Restart the application
   # If in Docker:
   docker restart urbo-backend-spring
   ```

---

### Issue 3: Backend Not Running

**Problem:** Backend isn't running, so schedulers can't fetch from Orion

**Fix:**
1. **If running locally:**
   ```powershell
   cd urbo-cms/backend
   .\gradlew.bat :urbo-app:bootRun
   ```

2. **If in Docker:**
   ```powershell
   cd urbo-cms/backend/docker
   docker-compose up -d
   ```

---

### Issue 4: Node-RED Flows Not Configured

**Problem:** Node-RED flows are pointing to wrong APIs or not configured

**Fix:**
1. Open Node-RED: http://127.0.0.1:1880
2. Check environment variables are set:
   - `SC_ORION_SERVER=http://host.docker.internal:1026`
   - `ORION_AUTH_URL=http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token`
3. Update API URLs to your village's APIs
4. Click "Deploy"

---

### Issue 5: Schedulers Running But No Data

**Problem:** Schedulers are running but Orion is empty or connection fails

**Fix:**
1. **Check Orion has data:**
   ```powershell
   Invoke-WebRequest -Uri "http://localhost:1026/v2/entities?options=keyValues" -UseBasicParsing
   ```

2. **Check backend can reach Orion:**
   - If backend is local: Uses `localhost:1026` ✅
   - If backend is in Docker: Should use `orion:1026` or `urbo-backend-orion:1026`

3. **Check Orion API URL in backend config:**
   ```properties
   orion.api.url=http://localhost:8000/orion/v2/entities?options=keyValues
   ```
   - If using Kong: `http://localhost:8000/orion/...`
   - If direct: `http://localhost:1026/v2/entities?options=keyValues`

---

## 🧪 Test the Complete Flow

### Step 1: Send Data to Orion

1. Open Node-RED: http://127.0.0.1:1880
2. Click inject node in Events flow
3. Check debug panel - should see `statusCode: 204`
4. Verify in Orion:
   ```powershell
   Invoke-WebRequest -Uri "http://localhost:1026/v2/entities?type=Event&options=keyValues&limit=5" -UseBasicParsing
   ```

### Step 2: Wait for Scheduler (or trigger manually)

**Option A: Wait 30 minutes** for scheduler to run automatically

**Option B: Restart backend** to trigger scheduler immediately

**Option C: Check if scheduler runs on startup**

### Step 3: Check Database

```powershell
# Before
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"

# Send data from Node-RED

# After (wait or restart backend)
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"

# Should see more records!
```

---

## 📋 Quick Checklist

- [ ] Orion has entities? (`curl http://localhost:1026/v2/entities`)
- [ ] Node-RED is running? (`docker ps --filter "name=node-red"`)
- [ ] Node-RED flows are deployed? (Check Node-RED UI)
- [ ] Node-RED sending data? (Check debug panel for `statusCode: 204`)
- [ ] Schedulers enabled? (Check `application-local.properties`)
- [ ] Backend is running? (Check if process is running)
- [ ] Backend can reach Orion? (Check backend logs)
- [ ] Schedulers are running? (Check backend logs for scheduler activity)

---

## 🎯 Most Likely Issues

1. **Schedulers are disabled** - Enable them in `application-local.properties`
2. **Backend not running** - Start backend (locally or Docker)
3. **Orion is empty** - Trigger Node-RED flows to send data
4. **Node-RED not configured** - Check environment variables and API URLs

---

## ✅ Quick Fix

**Most common issue: Schedulers are disabled**

1. Edit `application-local.properties`
2. Set all schedulers to `enabled=true`
3. Restart backend
4. Wait 30 minutes or trigger Node-RED flow

**This should start syncing data from Orion to database!** 🎉
