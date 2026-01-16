# Node-RED Data Flow & Database Insertion Guide

## 🎯 Complete Data Flow Architecture

```
┌─────────────────┐
│  External APIs  │  (kalender-soest.de, news APIs, etc.)
│                 │
│  - Events API   │
│  - News API     │
│  - Parking API  │
│  - POI API      │
└────────┬────────┘
         │
         │ HTTP GET
         ▼
┌─────────────────┐
│   Node-RED      │  (Data Integration Layer)
│                 │
│  1. Fetch Data  │
│  2. Transform   │
│  3. Validate    │
│  4. Send to     │
│     Orion       │
└────────┬────────┘
         │
         │ POST /v2/op/update
         │ (FIWARE format)
         ▼
┌─────────────────┐
│ Orion Context   │  (FIWARE Context Broker)
│    Broker       │
│                 │
│  - Stores data  │
│  - FIWARE format│
│  - Service paths│
└────────┬────────┘
         │
         │ HTTP GET (every 30min)
         ▼
┌─────────────────┐
│ Spring Backend  │  (Kotlin Application)
│                 │
│  Schedulers:    │
│  - EventsScheduler│
│  - NewsScheduler │
│  - PoiScheduler │
│  - etc.         │
└────────┬────────┘
         │
         │ JPA/Hibernate
         │ Repository.save()
         ▼
┌─────────────────┐
│  PostgreSQL     │  (Database Tables)
│                 │
│  - event        │
│  - news         │
│  - poi          │
│  - etc.         │
└─────────────────┘
```

---

## 📋 How Node-RED Works

### What is Node-RED?
Node-RED is a **visual programming tool** for connecting APIs, services, and devices. In this project, it acts as a **data integration layer** that:
1. Fetches data from external city APIs
2. Transforms data to FIWARE standard format
3. Sends data to Orion Context Broker

### Node-RED Flow Files Location
All Node-RED flows are in: `node-red-flows/`
- `events.json` - Handles events data
- `news.json` - Handles news data
- `parking.json` - Handles parking data
- `pois.json` - Handles POI data
- `citizen-services.json` - Handles citizen services
- `waste.json` - Handles waste collection data

---

## 🔄 Step-by-Step: How Data Gets Inserted into Each Table

### **EVENT TABLES** (`event`, `event_occurrence`, `event_categories`)

#### Step 1: Node-RED Fetches Data
**File:** `node-red-flows/events.json`

```javascript
// Node-RED runs every 2 hours (7200 seconds)
// Injects trigger → GET https://kalender-soest.de/api/kalender
```

**Code Block 1 - Node-RED Event Fetch:**
```javascript
// Line 399-422 in events.json
{
  "type": "http request",
  "name": "GET Veranstaltungen",
  "method": "GET",
  "url": "https://kalender-soest.de/api/kalender"
}
```

#### Step 2: Node-RED Transforms Data
**Code Block 2 - Transform to FIWARE Format:**
```javascript
// Line 498-512 in events.json
// Transforms Soest API format → FIWARE Event format
items.forEach(function (item) {
    entities.push({
        "id": item.identifier,
        "type": "Event",
        "name": item.name,
        "startDate": toBerlinTime(startDate),
        "endDate": toBerlinTime(endDate),
        "category": categoryArray,
        "location": {
            "coordinates": [item.location.latitude, item.location.longitude]
        },
        // ... more fields
    })
});
```

#### Step 3: Node-RED Sends to Orion
**Code Block 3 - POST to Orion:**
```javascript
// Line 553-567 in events.json
msg.payload = {
    "actionType": "append",
    "entities": msg.payload  // Array of transformed events
};

msg.url = env.get("SC_ORION_SERVER") + "/v2/op/update?options=keyValues"
msg.headers = {
    'Authorization': 'Bearer ' + token,
    'Fiware-Service': 'soest_dataspace',
    'Fiware-ServicePath': '/events',
    'Content-Type': 'application/json'
};
// POST request to Orion
```

#### Step 4: Backend Scheduler Fetches from Orion
**File:** `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/event/EventsScheduler.kt`

```kotlin
@Scheduled(fixedRateString = "${urbo.scheduler.event.fixed-rate}")  // Every 30 minutes
fun getAndCreateEvents() {
    eventAdapter.getEvents().forEach { event ->
        eventService.save(event)  // Saves to database
    }
}
```

#### Step 5: Backend Saves to Database
**File:** `urbo-core/src/main/kotlin/io/swcode/urbo/cms/domain/model/event/EventService.kt`

```kotlin
@Transactional
open fun save(request: Event): Event {
    // Check if event exists by externalId
    val existingEvents = eventRepository.findDistinctByOccurrencesExternalIdIn(incomingIds)
    
    if (existingEvents.isEmpty()) {
        // INSERT new event
        return eventRepository.save(request)
    } else {
        // UPDATE existing event
        return eventRepository.save(existingEvents.first().updateFrom(request))
    }
}
```

**SQL Insert Example:**
```sql
INSERT INTO event (id, title, description, ...) 
VALUES (uuid, 'Event Name', 'Description', ...);

INSERT INTO event_occurrence (id, external_id, event_id, start_at, end_at, ...)
VALUES (uuid, 'external-123', event_uuid, '2024-01-01', '2024-01-02', ...);
```

---

### **NEWS TABLES** (`news`, `news_authors`, `news_source_category`)

#### Flow:
1. **Node-RED** (`news.json`) fetches from multiple news sources
2. Transforms to FIWARE News format
3. POSTs to Orion at `/v2/op/update?options=keyValues` with `Fiware-ServicePath: /news`
4. **Backend** `NewsScheduler` runs every 30 minutes
5. Fetches from Orion via `NewsAdapter`
6. `NewsService.save()` inserts/updates in database

**Code Block - News Service Save:**
```kotlin
// urbo-core/.../NewsService.kt
@Transactional
open fun save(news: News): News {
    val existingNews = news.externalId?.let {
        getNewsRepository().findNewsByExternalId(news.externalId)
    }
    
    return if (existingNews != null) {
        // UPDATE
        getNewsRepository().save(existingNews.updateFrom(news))
    } else {
        // INSERT
        val savedNews = getNewsRepository().save(news)
        // Trigger async image download
        savedNews.image?.let { image ->
            getCommandBus().submitAsyncCommand(DownloadNewsImageCommand(...))
        }
        savedNews
    }
}
```

---

### **PARKING TABLES** (`parking_area`, `parking_opening_hours`, etc.)

#### Flow:
1. **Node-RED** (`parking.json`) fetches parking data
2. Transforms to FIWARE Parking format
3. POSTs to Orion with `Fiware-ServicePath: /parking_areas`
4. **Backend** `ParkingScheduler` runs every **3 minutes** (more frequent!)
5. `ParkingService.save()` upserts parking areas

**Why every 3 minutes?** Parking availability changes frequently!

---

### **POI TABLES** (`poi`, `poi_source_category`)

#### Flow:
1. **Node-RED** (`pois.json`) fetches POI data
2. Transforms to FIWARE POI format
3. POSTs to Orion with `Fiware-ServicePath: /poi`
4. **Backend** `PoiScheduler` runs periodically
5. `PoiService.save()` inserts/updates POIs

---

### **CITIZEN SERVICE TABLES** (`citizen_service`, `citizen_service_tags`)

#### Flow:
1. **Node-RED** (`citizen-services.json`) fetches citizen service data
2. Transforms to FIWARE format
3. POSTs to Orion with `Fiware-ServicePath: /citizenServices`
4. **Backend** `CitizenScheduler` runs every 30 minutes
5. `CitizenServiceService.save()` saves to database

---

### **WASTE COLLECTION TABLES** (`waste_collection_location`, `waste_collection_date`)

#### Flow:
1. **Node-RED** (`waste.json`) fetches waste collection schedules
2. Transforms to FIWARE format
3. POSTs to Orion with `Fiware-ServicePath: /waste_collection`
4. **Backend** `WasteScheduler` runs every 30 minutes
5. `WasteService.save()` saves collection dates and locations

---

## 🔑 Key Node-RED Components

### 1. **"With Orion Access Token" Subflow**
**File:** `node-red-flows/with-orion-access-token.json`

**Purpose:** Gets authentication token from Keycloak before making Orion requests

**Flow:**
```javascript
// 1. Prepare token request
msg.payload = {
    "client_id": "api-access",
    "grant_type": "password",
    "username": env.get("SOEST_APP_USERNAME"),
    "password": env.get("SOEST_APP_PASSWORD")
};

// 2. POST to Keycloak token endpoint
// 3. Extract access_token from response
// 4. Set Authorization header: "Bearer {token}"
```

### 2. **"Orion char encoder" Subflow**
**File:** `node-red-flows/orion-char-encoder.json`

**Purpose:** Escapes special characters for Orion compatibility

```javascript
function escapeInvalidCharacters(value) {
    return value
        .replace(/</g, '\\u003C')
        .replace(/>/g, '\\u003E')
        .replace(/"/g, '\\u0022')
        // ... more escapes
}
```

### 3. **"toBerlinTime" Subflow**
**File:** `node-red-flows/to-berlin-time.json`

**Purpose:** Converts all dates to Berlin timezone (UTC+1/UTC+2)

```javascript
const {DateTime} = luxon;
function convertToBerlinTime(dateInput) {
    const parsedDate = DateTime.fromISO(dateInput, { zone: 'Europe/Berlin' });
    return parsedDate.toISO();
}
```

### 4. **"Rate Limiter" Subflow**
**File:** `node-red-flows/rate-limiter.json`

**Purpose:** Limits request rate to avoid overwhelming APIs

```javascript
// Splits array into chunks of 50
// Adds delay between chunks (1-5 seconds)
```

---

## 📊 Database Insertion Details

### How INSERT Works in Backend

#### 1. **Repository Pattern**
```kotlin
// EventRepository.kt extends JpaRepository<Event, UUID>
interface EventRepository : JpaRepository<Event, UUID> {
    fun findDistinctByOccurrencesExternalIdIn(externalIds: List<String>): List<Event>
}
```

#### 2. **Service Layer - Upsert Logic**
```kotlin
// EventService.kt
@Transactional
open fun save(request: Event): Event {
    // Check if exists by externalId
    val existing = eventRepository.findDistinctByOccurrencesExternalIdIn(...)
    
    if (existing.isEmpty()) {
        // NEW → INSERT
        return eventRepository.save(request)
    } else {
        // EXISTS → UPDATE
        return eventRepository.save(existing.first().updateFrom(request))
    }
}
```

#### 3. **JPA/Hibernate Converts to SQL**
```sql
-- If new:
INSERT INTO event (id, title, description, created_at, ...)
VALUES (gen_random_uuid(), 'Event Title', 'Description', now(), ...);

-- If exists:
UPDATE event 
SET title = 'Updated Title', description = 'Updated Desc', ...
WHERE id = 'existing-uuid';
```

#### 4. **Related Tables (Cascading)**
```kotlin
// When saving Event, Hibernate automatically:
// 1. Saves event_occurrence records
// 2. Saves event_categories join table
// 3. Saves event_source_category relationships
```

---

## 🔄 Complete Example: Event Insertion Flow

### Timeline:
1. **00:00** - Node-RED inject node triggers (every 2 hours)
2. **00:00:01** - Node-RED GETs `https://kalender-soest.de/api/kalender`
3. **00:00:02** - Node-RED transforms data to FIWARE format
4. **00:00:03** - Node-RED gets Orion access token
5. **00:00:04** - Node-RED POSTs to Orion: `/v2/op/update`
6. **00:00:05** - Orion stores data
7. **00:30:00** - Backend `EventsScheduler` runs (every 30 min)
8. **00:30:01** - Backend GETs from Orion: `/v2/entities?options=keyValues`
9. **00:30:02** - Backend converts Orion DTO → Event entity
10. **00:30:03** - Backend `EventService.save()` checks if exists
11. **00:30:04** - Backend `EventRepository.save()` → SQL INSERT/UPDATE
12. **00:30:05** - PostgreSQL commits transaction
13. **✅ Data visible in database!**

---

## 🛠️ Node-RED Configuration

### Environment Variables (Node-RED needs):
```bash
SOEST_APP_USERNAME=your_username
SOEST_APP_PASSWORD=your_password
SOEST_APP_CLIENT_SECRET=your_secret
SC_ORION_SERVER=https://apim.5fswf.beispiel-stadt.de/gateway/fiware/ngsi
ORION_AUTH_URL=http://keycloak:8080/realms/orion/protocol/openid-connect/token
```

### Node-RED Schedule:
- **Events:** Every 2 hours (7200 seconds)
- **News:** Depends on source (varies)
- **Parking:** More frequent (real-time updates)
- **POIs:** Periodic updates
- **Waste:** Daily/weekly updates

---

## 🎯 Summary: How Each Table Gets Data

| Table | Node-RED Flow | Orion Path | Backend Scheduler | Frequency |
|-------|--------------|------------|-------------------|-----------|
| `event` | `events.json` | `/events` | `EventsScheduler` | 30 min |
| `event_occurrence` | `events.json` | `/events` | `EventsScheduler` | 30 min |
| `news` | `news.json` | `/news` | `NewsScheduler` | 30 min |
| `parking_area` | `parking.json` | `/parking_areas` | `ParkingScheduler` | 3 min |
| `poi` | `pois.json` | `/poi` | `PoiScheduler` | Periodic |
| `citizen_service` | `citizen-services.json` | `/citizenServices` | `CitizenScheduler` | 30 min |
| `waste_collection_*` | `waste.json` | `/waste_collection` | `WasteScheduler` | 30 min |
| `category` | N/A | N/A | Auto-created during sync | On-demand |
| `users` | N/A | N/A | `AdminUserInitializer` | On startup |
| `feedback_*` | N/A | N/A | Manual API calls | On-demand |

---

## 🔍 Debugging Node-RED

### Check Node-RED Status:
```bash
# Backend endpoint
GET http://localhost:8080/v1/node-red-status
```

### View Node-RED Flows:
1. Access Node-RED UI (usually `http://localhost:1880`)
2. Import flow files from `node-red-flows/`
3. Deploy flows
4. Check debug panel for messages

### Common Issues:
- **Authentication fails:** Check Keycloak credentials
- **Orion connection fails:** Check `SC_ORION_SERVER` URL
- **Data not appearing:** Check scheduler is enabled in `application.properties`

---

## 📝 Code Blocks Reference

**Code Block 1:** Node-RED HTTP Request node configuration
**Code Block 2:** Node-RED JavaScript transformation function
**Code Block 3:** Node-RED Orion POST request preparation

These are the key JavaScript code sections in Node-RED flows that handle data transformation and API calls.
