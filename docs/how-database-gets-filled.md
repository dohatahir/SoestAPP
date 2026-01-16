# How the Database Gets Filled from Orion

## 📊 Data Flow Architecture

```
┌─────────────┐
│  Node-RED   │  Fetches from external APIs
│             │  Transforms to FIWARE format
│             │  POSTs to Orion
└──────┬──────┘
       │
       │ POST /v2/op/update
       ▼
┌─────────────┐
│    Orion    │  Stores data in FIWARE format
│  Context    │  (MongoDB backend)
│   Broker    │
└──────┬──────┘
       │
       │ HTTP GET (every 30 min)
       │ /v2/entities?options=keyValues
       ▼
┌─────────────┐
│   Backend   │  Spring Boot Schedulers
│  Schedulers │  Fetch from Orion
│             │  Convert to entities
│             │  Save to PostgreSQL
└──────┬──────┘
       │
       │ JPA/Hibernate
       │ Repository.save()
       ▼
┌─────────────┐
│ PostgreSQL  │  Your database tables
│  Database   │  - event
│             │  - news
│             │  - poi
│             │  - etc.
└─────────────┘
```

---

## ✅ Yes, Database is Filled from Orion!

### The Process:

1. **Node-RED** fetches data from external APIs (events, news, etc.)
2. **Node-RED** transforms data to FIWARE format
3. **Node-RED** sends data to **Orion** via `POST /v2/op/update`
4. **Orion** stores data in MongoDB (FIWARE format)
5. **Backend Schedulers** run periodically (every 30 minutes)
6. **Schedulers** fetch data from Orion via `GET /v2/entities`
7. **Schedulers** convert FIWARE format to domain entities
8. **Schedulers** save to PostgreSQL using JPA repositories

---

## 🔄 Scheduler Details

### Events Scheduler

**File:** `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/event/EventsScheduler.kt`

```kotlin
@Scheduled(fixedRateString = "${urbo.scheduler.event.fixed-rate}")
fun getAndCreateEvents() {
    eventAdapter.getEvents().forEach { event ->
        eventService.save(event)  // Saves to database
    }
}
```

**Configuration:**
```properties
urbo.scheduler.event.enabled=true
urbo.scheduler.event.fixed-rate=PT30M  # Every 30 minutes
```

**Flow:**
1. `EventsScheduler` calls `EventAdapter.getEvents()`
2. `EventAdapter` fetches from Orion: `GET /v2/entities?type=Event&options=keyValues`
3. `OrionEventAssembler` converts FIWARE format to `Event` entity
4. `EventService.save()` saves to database (upsert by `externalId`)

---

### News Scheduler

**File:** `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/news/NewsScheduler.kt`

```kotlin
@Scheduled(fixedRateString = "${urbo.scheduler.news.fixed-rate}")
fun getAndCreateNews() {
    newsAdapter.getNews().forEach { news ->
        newsService.save(news)  // Saves to database
    }
}
```

**Configuration:**
```properties
urbo.scheduler.news.enabled=true
urbo.scheduler.news.fixed-rate=PT30M  # Every 30 minutes
```

---

### Other Schedulers

- **POI Scheduler** - Fetches POIs from Orion
- **Parking Scheduler** - Fetches parking data (runs every 3 minutes)
- **Citizen Service Scheduler** - Fetches citizen services
- **Waste Collection Scheduler** - Fetches waste collection data

---

## 🔍 How to Verify

### 1. Check Orion Has Data

```powershell
# Get entities from Orion
Invoke-WebRequest -Uri "http://localhost:1026/v2/entities?options=keyValues&limit=5" -UseBasicParsing
```

Should return JSON with entities.

### 2. Check Scheduler is Running

```powershell
# Check backend logs for scheduler activity
docker logs urbo-backend-spring --tail 100 | Select-String -Pattern "scheduler|Scheduled|getAndCreate"
```

Should see logs like:
```
EventsScheduler - Fetching events from Orion
EventsScheduler - Saved 10 events to database
```

### 3. Check Database Has Data

```powershell
# Count records in database
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM news;"
```

---

## ⚙️ Scheduler Configuration

### Enable/Disable Schedulers

**File:** `urbo-cms/backend/urbo-core/src/main/resources/application.properties`

```properties
# Enable schedulers
urbo.scheduler.event.enabled=true
urbo.scheduler.news.enabled=true
urbo.scheduler.poi.enabled=true
urbo.scheduler.parking.enabled=true
urbo.scheduler.citizen-service.enabled=true
urbo.scheduler.waste-collection.enabled=true

# Set intervals
urbo.scheduler.event.fixed-rate=PT30M  # 30 minutes
urbo.scheduler.news.fixed-rate=PT30M
urbo.scheduler.parking.fixed-rate=PT3M  # 3 minutes (more frequent)
```

### Restart Backend After Changes

```powershell
docker restart urbo-backend-spring
```

---

## 📋 Complete Flow Example

### Example: Adding an Event

1. **Node-RED** fetches from: `https://kalender-soest.de/api/kalender`
2. **Node-RED** transforms to FIWARE format:
   ```json
   {
     "id": "event-123",
     "type": "Event",
     "name": {"value": "City Festival"},
     "startDate": {"value": "2024-12-31T10:00:00Z"}
   }
   ```
3. **Node-RED** POSTs to Orion:
   ```bash
   POST http://localhost:1026/v2/op/update
   Headers:
     Fiware-Service: soest_dataspace
     Fiware-ServicePath: /events
   ```
4. **Orion** stores in MongoDB
5. **Backend Scheduler** (runs every 30 min):
   - Fetches: `GET http://localhost:1026/v2/entities?type=Event&options=keyValues`
   - Converts to `Event` entity
   - Saves to PostgreSQL: `INSERT INTO event (...) VALUES (...)`

---

## 🎯 Key Points

✅ **Yes, database is filled from Orion!**

- Node-RED → Orion (data ingestion)
- Backend Schedulers → Orion → Database (data sync)

✅ **Orion is the intermediate storage:**
- Acts as a buffer between Node-RED and database
- Allows multiple sources to write data
- Backend schedulers control when data is synced

✅ **Schedulers run automatically:**
- Every 30 minutes (configurable)
- Fetch all entities from Orion
- Upsert to database (update if exists, insert if new)

---

## 🔧 Troubleshooting

### If Database is Empty:

1. **Check Orion has data:**
   ```powershell
   Invoke-WebRequest -Uri "http://localhost:1026/v2/entities?options=keyValues" -UseBasicParsing
   ```

2. **Check schedulers are enabled:**
   ```powershell
   Select-String -Path "application*.properties" -Pattern "scheduler.*enabled"
   ```

3. **Check scheduler logs:**
   ```powershell
   docker logs urbo-backend-spring | Select-String -Pattern "scheduler"
   ```

4. **Manually trigger Node-RED flow:**
   - Open Node-RED
   - Click inject node
   - Wait 30 minutes for scheduler to run
   - Or restart backend to trigger immediately

---

## 📊 Current Status

Based on your system:
- ✅ **Orion:** Accessible (currently 0 entities - needs data from Node-RED)
- ✅ **Database:** Has some data (4 events, 6 news, 4 POIs)
- ⚠️ **Schedulers:** Need to verify they're running

**Next Steps:**
1. Trigger Node-RED flows to send data to Orion
2. Wait for schedulers to sync to database
3. Verify data appears in database

---

**Yes, the database is filled from Orion via backend schedulers!** 🎉
