# Enable Schedulers to Fill Database from Orion

## ✅ Yes, Database is Filled from Orion!

The database **IS** filled from Orion via backend schedulers, but they're currently **DISABLED**.

---

## 🔍 Current Status

- ✅ **Orion:** Accessible (0 entities - needs data from Node-RED)
- ✅ **Database:** Has data (4 events, 6 news, 4 POIs)
- ❌ **Schedulers:** **DISABLED** (all set to `false`)

---

## 🔧 How to Enable Schedulers

### Step 1: Edit Configuration File

**File:** `urbo-cms/backend/urbo-core/src/main/resources/application-local.properties`

**Current (DISABLED):**
```properties
urbo.scheduler.event.enabled=false
urbo.scheduler.news.enabled=false
urbo.scheduler.poi.enabled=false
urbo.scheduler.parking.enabled=false
urbo.scheduler.waste-collection.enabled=false
urbo.scheduler.citizen-service.enabled=false
```

**Change to (ENABLED):**
```properties
urbo.scheduler.event.enabled=true
urbo.scheduler.news.enabled=true
urbo.scheduler.poi.enabled=true
urbo.scheduler.parking.enabled=true
urbo.scheduler.waste-collection.enabled=true
urbo.scheduler.citizen-service.enabled=true
```

### Step 2: Restart Backend

```powershell
docker restart urbo-backend-spring
```

Wait 30-60 seconds for backend to start.

### Step 3: Verify Schedulers are Running

```powershell
# Check logs for scheduler activity
docker logs urbo-backend-spring --tail 50 | Select-String -Pattern "scheduler|Scheduled|getAndCreate"
```

Should see logs like:
```
EventsScheduler - Fetching events from Orion
EventsScheduler - Saved 10 events to database
```

---

## 📊 How It Works

### Complete Flow:

```
1. Node-RED
   ↓ Fetches from external APIs
   ↓ Transforms to FIWARE format
   ↓ POSTs to Orion
   
2. Orion Context Broker
   ↓ Stores data in MongoDB
   
3. Backend Schedulers (every 30 minutes)
   ↓ Fetch from Orion: GET /v2/entities
   ↓ Convert FIWARE → Domain entities
   ↓ Save to PostgreSQL
   
4. PostgreSQL Database
   ✅ Data is now in your database!
```

---

## ⚙️ Scheduler Configuration

### Default Intervals:

```properties
# In application.properties
urbo.scheduler.event.fixed-rate=PT30M        # Every 30 minutes
urbo.scheduler.news.fixed-rate=PT30M         # Every 30 minutes
urbo.scheduler.poi.fixed-rate=PT30M         # Every 30 minutes
urbo.scheduler.parking.fixed-rate=PT3M      # Every 3 minutes (more frequent!)
urbo.scheduler.citizen-service.fixed-rate=PT30M
urbo.scheduler.waste-collection.fixed-rate=PT30M
```

### Why Parking is Every 3 Minutes?

Parking availability changes frequently, so it needs more frequent updates!

---

## 🧪 Test the Flow

### Step 1: Send Data to Orion

1. **Open Node-RED:** http://127.0.0.1:1880
2. **Click inject node** in Events flow
3. **Check debug panel** - should see `statusCode: 204`
4. **Verify in Orion:**
   ```powershell
   Invoke-WebRequest -Uri "http://localhost:1026/v2/entities?type=Event&options=keyValues&limit=5" -UseBasicParsing
   ```

### Step 2: Wait for Scheduler (or trigger manually)

**Option A: Wait 30 minutes** for scheduler to run automatically

**Option B: Restart backend** to trigger immediately (schedulers run on startup)

### Step 3: Check Database

```powershell
# Count events
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"

# Should see more events than before!
```

---

## 📋 Quick Enable Checklist

- [ ] Edit `application-local.properties`
- [ ] Set all schedulers to `enabled=true`
- [ ] Save file
- [ ] Restart backend: `docker restart urbo-backend-spring`
- [ ] Wait 30 seconds
- [ ] Check logs for scheduler activity
- [ ] Send data from Node-RED to Orion
- [ ] Wait for scheduler to sync (or restart backend)
- [ ] Verify data in database

---

## 🔍 Verify Schedulers are Working

### Check Logs:

```powershell
# Real-time log monitoring
docker logs -f urbo-backend-spring | Select-String -Pattern "scheduler|Scheduled"
```

### Check Database Growth:

```powershell
# Before
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"

# Send data from Node-RED

# After (wait 30 minutes or restart backend)
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"

# Should see more records!
```

---

## 💡 Important Notes

1. **Schedulers fetch from Orion, not directly from Node-RED**
   - Node-RED → Orion (data ingestion)
   - Schedulers → Orion → Database (data sync)

2. **Schedulers run automatically every 30 minutes**
   - No manual intervention needed
   - Uses ShedLock to prevent concurrent execution

3. **Upsert Logic:**
   - If entity exists (by `externalId`), it updates
   - If entity doesn't exist, it creates new

4. **Orion is the Source of Truth:**
   - Database is a copy/sync of Orion
   - Orion stores data in FIWARE format
   - Database stores data in domain entity format

---

## ✅ Summary

**Yes, the database is filled from Orion!**

- ✅ Architecture supports it
- ❌ Schedulers are currently disabled
- ✅ Easy to enable (just change `false` to `true`)
- ✅ Will automatically sync every 30 minutes

**Enable the schedulers and your database will automatically stay in sync with Orion!** 🎉
