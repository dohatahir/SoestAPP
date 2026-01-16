# Guide: Adding Data for a New Village

This guide shows you exactly where and how to add data for a new village/city.

---

## 🎯 Overview: What Needs to Change

To add a new village, you need to configure:

1. **Frontend App Configuration** - Village name, coordinates, contact info
2. **Node-RED Flows** - Data source APIs for the new village
3. **Backend Configuration** - Orion service paths (optional, if using separate service)
4. **Data Insertion** - Add initial data via API or scripts

---

## 📍 Step 1: Change Frontend App Configuration

### 1.1 Change Village Name

**File:** `app/apps/app/src/app/app-tokens.ts`

```typescript
export const APP_CONFIG: AppConfig = {
  name: 'YourVillageApp',        // Change this
  city: 'YourVillage',           // Change this
};
```

### 1.2 Change Village Coordinates & Contact Info

**File:** `app/apps/app/src/environments/enviroment.base.ts`

```typescript
map: {
  center: [YOUR_LONGITUDE, YOUR_LATITUDE] as [number, number],  // Change coordinates
  zoom: 14,
},
featureHelp: {
  phoneNumbers: {
    mainNumber: 'YOUR_PHONE_NUMBER',        // Change this
    secondaryNumber: 'YOUR_SECONDARY',      // Change this
    appSupportNumber: 'YOUR_SUPPORT',       // Change this
  },
  address: {
    street: 'YOUR_STREET_ADDRESS',         // Change this
    coordinates: {
      latitude: YOUR_LATITUDE,            // Change this
      longitude: YOUR_LONGITUDE,           // Change this
    },
  },
  email: 'app@yourvillage.de',            // Change this
  cityInfo: {
    cityName: 'YourVillage',               // Change this
    officeName: 'Bürgerbüro YourVillage',  // Change this
    supportCenterName: 'stadtLABOR YourVillage', // Change this
  },
},
```

---

## 🔄 Step 2: Configure Node-RED for New Village Data Sources

### 2.1 Update Events Flow

**File:** `node-red-flows/events.json`

**Find this section (around line 407):**
```json
{
  "name": "GET Veranstaltungen",
  "method": "GET",
  "url": "https://kalender-soest.de/api/kalender"  // CHANGE THIS
}
```

**Change to your village's events API:**
```json
{
  "name": "GET Veranstaltungen",
  "method": "GET",
  "url": "https://your-village-api.com/api/events"  // Your API URL
}
```

**Also update the transformation function (around line 499)** to match your API's data format.

### 2.2 Update News Flow

**File:** `node-red-flows/news.json`

Find all HTTP request nodes that fetch news and update URLs to your village's news APIs.

**Example:**
```json
{
  "name": "GET News from Source",
  "url": "https://your-village-news.com/api/news"  // Change this
}
```

### 2.3 Update Other Flows

Update these files similarly:
- `node-red-flows/parking.json` - Parking data API
- `node-red-flows/pois.json` - POI data API
- `node-red-flows/citizen-services.json` - Citizen services API
- `node-red-flows/waste.json` - Waste collection API

---

## ⚙️ Step 3: Backend Configuration (Optional)

### 3.1 Change Orion Service Name (if using separate service)

**File:** `urbo-cms/backend/urbo-core/src/main/resources/application.properties`

```properties
# Change from "soest_dataspace" to your village's service name
orion.fiware.service=your_village_dataspace
```

**File:** `urbo-cms/backend/urbo-core/src/main/resources/application-local.properties`

```properties
# Update Orion API URLs if your village uses different endpoints
orion.api.event.url=http://your-orion-server/orion/v2/entities?options=keyValues
orion.api.news.url=http://your-orion-server/orion/v2/entities?options=keyValues
# ... etc
```

### 3.2 Update Node-RED Environment Variables

In Node-RED, update these environment variables:

```bash
# In Node-RED settings or .env file
SC_ORION_SERVER=https://your-orion-server.com/gateway/fiware/ngsi
SOEST_APP_USERNAME=your_username        # Rename if needed
SOEST_APP_PASSWORD=your_password
SOEST_APP_CLIENT_SECRET=your_secret
```

**Note:** The variable names say "SOEST" but they work for any village - just update the values.

---

## 📝 Step 4: Add Data to Database

You have **3 options** to add data:

### Option A: Use Node-RED (Recommended - Automatic)

1. **Deploy updated Node-RED flows** with your village's API URLs
2. **Node-RED will automatically:**
   - Fetch data from your APIs
   - Transform to FIWARE format
   - Send to Orion Context Broker
3. **Backend schedulers will automatically:**
   - Fetch from Orion every 30 minutes
   - Save to PostgreSQL database

**No manual database insertion needed!**

---

### Option B: Use API Endpoints (Manual Entry)

Use the backend API to add data directly:

#### Add Events:
```bash
POST http://localhost:8080/v1/events/push-integration
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "title": "Village Festival",
  "description": "Annual village festival",
  "startDate": "2024-07-01T10:00:00Z",
  "endDate": "2024-07-01T18:00:00Z",
  "location": {
    "locationName": "Village Square",
    "coordinates": {
      "latitude": YOUR_LAT,
      "longitude": YOUR_LON
    }
  },
  "categories": ["Festival", "Community"]
}
```

#### Add News:
```bash
POST http://localhost:8080/v1/news
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "title": "Village News",
  "content": "News content here",
  "date": "2024-01-15T10:00:00Z",
  "categoryIds": ["category-uuid-1", "category-uuid-2"]
}
```

#### Add POIs:
```bash
POST http://localhost:8080/v1/pois/push-integration
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "name": "Village Museum",
  "description": "Local history museum",
  "location": {
    "coordinates": {
      "latitude": YOUR_LAT,
      "longitude": YOUR_LON
    }
  },
  "categoryIds": ["category-uuid"]
}
```

#### Add Citizen Services:
```bash
POST http://localhost:8080/v1/citizenServices
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "title": "Residence Registration",
  "description": "Register your residence",
  "categoryIds": ["category-uuid"]
}
```

#### Add Parking Areas:
```bash
POST http://localhost:8080/v1/parking/push-integration
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "name": "Village Center Parking",
  "location": {
    "coordinates": {
      "latitude": YOUR_LAT,
      "longitude": YOUR_LON
    }
  },
  "capacity": {
    "total": 50,
    "remaining": 30
  }
}
```

---

### Option C: Create a Population Script (Bulk Data)

Create a script similar to `scripts/populate-hamburg-data.js`:

**File:** `scripts/populate-your-village-data.js`

```javascript
#!/usr/bin/env node

// Configuration
const VILLAGE_CENTER = {
  latitude: YOUR_LATITUDE,
  longitude: YOUR_LONGITUDE
};

// Your village data
const events = [
  {
    title: "Village Festival 2024",
    description: "Annual community festival",
    startDate: "2024-07-01T10:00:00Z",
    endDate: "2024-07-01T18:00:00Z",
    location: {
      locationName: "Village Square",
      coordinates: { latitude: YOUR_LAT, longitude: YOUR_LON }
    }
  },
  // ... more events
];

const news = [
  {
    title: "Welcome to Our Village",
    content: "News content here",
    date: "2024-01-15T10:00:00Z"
  },
  // ... more news
];

// Use the same structure as populate-hamburg-data.js
// See scripts/populate-hamburg-data.js for full example
```

**Run it:**
```bash
node scripts/populate-your-village-data.js
```

---

## 🗄️ Step 5: Direct Database Insertion (Advanced)

If you want to insert data directly into PostgreSQL:

### 5.1 Connect to Database

```bash
docker exec -it urbo-backend-postgres psql -U postgres -d urbo
```

### 5.2 Insert Events

```sql
-- First, get or create a category
INSERT INTO category (id, type, created_at, updated_at)
VALUES (gen_random_uuid(), 'EVENTS', now(), now())
RETURNING id;

-- Insert event
INSERT INTO event (id, title, description, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'Village Festival',
  'Annual village festival',
  now(),
  now()
);

-- Insert event occurrence
INSERT INTO event_occurrence (
  id, 
  external_id, 
  event_id, 
  start_at, 
  end_at, 
  status,
  created_at
)
VALUES (
  gen_random_uuid(),
  'ext-event-001',
  (SELECT id FROM event WHERE title = 'Village Festival'),
  '2024-07-01 10:00:00',
  '2024-07-01 18:00:00',
  'SCHEDULED',
  now()
);
```

### 5.3 Insert News

```sql
INSERT INTO news (
  id,
  external_id,
  title,
  content,
  date,
  created_at,
  updated_at
)
VALUES (
  gen_random_uuid(),
  'ext-news-001',
  'Village News',
  'News content here',
  '2024-01-15 10:00:00',
  now(),
  now()
);
```

### 5.4 Insert POIs

```sql
INSERT INTO poi (
  id,
  external_id,
  name,
  description,
  location_latitude,
  location_longitude,
  created_at,
  updated_at
)
VALUES (
  gen_random_uuid(),
  'ext-poi-001',
  'Village Museum',
  'Local history museum',
  YOUR_LATITUDE,
  YOUR_LONGITUDE,
  now(),
  now()
);
```

---

## ✅ Step 6: Verify Data

### 6.1 Check Database

```bash
# Count events
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"

# View events
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT title, description FROM event LIMIT 10;"

# Check news
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT title, date FROM news LIMIT 10;"
```

### 6.2 Check API

```bash
# Get events
curl http://localhost:8080/v1/events

# Get news
curl http://localhost:8080/v1/news

# Get POIs
curl http://localhost:8080/v1/pois
```

### 6.3 Check Frontend

1. Start frontend: `npm start` or `ng serve`
2. Open app in browser
3. Verify village name appears correctly
4. Check map shows correct location
5. Verify data appears in app

---

## 🔧 Step 7: Update Node-RED Flows (Detailed)

### 7.1 Events Flow Transformation

In `node-red-flows/events.json`, find the transformation function (around line 499):

```javascript
// Update this function to match your API's data format
items.forEach(function (item) {
    // Your API might have different field names
    // Adjust these mappings:
    entities.push({
        "id": item.identifier,           // Your API field name
        "type": "Event",
        "name": item.name,                // Your API field name
        "startDate": toBerlinTime(item.startDate),  // Your API field name
        "endDate": toBerlinTime(item.endDate),     // Your API field name
        "location": {
            "coordinates": [
                item.location.latitude,   // Your API structure
                item.location.longitude
            ]
        },
        // ... map all your API fields to FIWARE format
    })
});
```

### 7.2 Deploy Node-RED Flows

1. Open Node-RED UI (usually `http://localhost:1880`)
2. Import flow files from `node-red-flows/`
3. Update all API URLs in the flows
4. Click "Deploy" button
5. Check debug panel for errors

---

## 📋 Quick Checklist

- [ ] Update `app-tokens.ts` with new village name
- [ ] Update `enviroment.base.ts` with coordinates and contact info
- [ ] Update Node-RED flows with new API URLs
- [ ] Update transformation functions to match your API format
- [ ] (Optional) Update backend `application.properties` for Orion service
- [ ] Deploy Node-RED flows
- [ ] Test data fetching
- [ ] Verify data appears in database
- [ ] Verify data appears in frontend app

---

## 🚀 Recommended Approach

**For a new village, I recommend:**

1. **Start with Option A (Node-RED)** - Set up automatic data fetching
2. **Use Option B (API)** - Add initial data manually for testing
3. **Once working, let Node-RED handle automatic updates**

This way:
- ✅ Data stays up-to-date automatically
- ✅ No manual database work needed
- ✅ Follows the same pattern as Soest

---

## 🆘 Troubleshooting

### Data not appearing?

1. **Check Node-RED is running:**
   ```bash
   curl http://localhost:1880
   ```

2. **Check backend schedulers are enabled:**
   ```properties
   # In application-local.properties
   urbo.scheduler.event.enabled=true
   urbo.scheduler.news.enabled=true
   ```

3. **Check Orion has data:**
   ```bash
   curl http://localhost:8000/orion/v2/entities?options=keyValues
   ```

4. **Check database:**
   ```bash
   docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT * FROM event LIMIT 5;"
   ```

### API format doesn't match?

- Update the transformation function in Node-RED flows
- Or create a custom adapter in backend (advanced)

---

## 📚 Related Files Reference

| What to Change | File Location |
|----------------|---------------|
| Village name | `app/apps/app/src/app/app-tokens.ts` |
| Coordinates, contact | `app/apps/app/src/environments/enviroment.base.ts` |
| Events API | `node-red-flows/events.json` |
| News API | `node-red-flows/news.json` |
| Parking API | `node-red-flows/parking.json` |
| POI API | `node-red-flows/pois.json` |
| Orion service | `urbo-cms/backend/urbo-core/src/main/resources/application.properties` |
| Orion URLs | `urbo-cms/backend/urbo-core/src/main/resources/application-local.properties` |

---

## 💡 Tips

1. **Test with one data type first** (e.g., just events) before adding all types
2. **Use DBeaver** to verify data is in database correctly
3. **Check Node-RED debug panel** to see transformed data
4. **Use Swagger UI** (`http://localhost:8080/swagger-ui`) to test API endpoints
5. **Check backend logs** for scheduler execution

---

Need help with a specific step? Let me know which part you're working on!
