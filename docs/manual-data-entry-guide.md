# Manual Data Entry Guide

This guide shows you how to manually add **Events**, **POIs**, and **Parking** data to your Kassel city app without needing external APIs.

---

## 🎯 Quick Overview

You have **3 methods** to add data manually:

1. **API Endpoints** (Recommended) - Use REST API with JSON
2. **CMS Frontend** (If available) - Use web interface
3. **Direct Database** (Advanced) - SQL inserts

---

## 🔐 Step 1: Get Authentication Token

All API endpoints require authentication. Get your token first:

### Option A: Using Keycloak (If configured)

```bash
# Get token from Keycloak
curl -X POST http://localhost:8080/realms/orion/protocol/openid-connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "client_secret=YOUR_CLIENT_SECRET"
```

### Option B: Check Environment Variables

Your Node-RED flows use these credentials. Check your `.env` or environment:
- `SOEST_APP_USERNAME`
- `SOEST_APP_PASSWORD`
- `SOEST_APP_CLIENT_SECRET`

### Option C: Use Admin User (If configured)

If you have an admin user configured, you can authenticate with:
```bash
# Login endpoint (if available)
POST http://localhost:8080/api/v1/auth/login
{
  "username": "admin@test.de",
  "password": "your_password"
}
```

**Save the token** - You'll need it for all API requests:
```bash
export TOKEN="your_access_token_here"
```

---

## 📅 Method 1: Add Events via API

### Endpoint
```
POST http://localhost:8080/api/v1/integrations/events
```

### Required Headers
```bash
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN
```

### Complete Example

```bash
curl -X POST http://localhost:8080/api/v1/integrations/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Kassel Summer Festival 2025",
    "subTitle": "Sommerfest in der Innenstadt",
    "description": "Großes Sommerfestival mit Musik, Kunst und kulinarischen Köstlichkeiten. Für die ganze Familie!",
    "apiSource": "manual-entry",
    "location": {
      "locationName": "Friedrichsplatz",
      "streetAddress": "Friedrichsplatz",
      "postalCode": "34117",
      "city": "Kassel",
      "coordinates": {
        "latitude": 51.3167,
        "longitude": 9.5000
      }
    },
    "contactPoint": {
      "name": "Stadt Kassel",
      "telephone": "+49 561 123456",
      "email": "events@kassel.de"
    },
    "offer": {
      "url": "https://kassel.de/events/summer-festival",
      "price": "Eintritt frei",
      "availability": "available",
      "description": "Freier Eintritt für alle"
    },
    "sourceCategories": ["Festival", "Musik", "Kultur"],
    "occurrences": [
      {
        "externalId": "kassel-summer-2025-001",
        "status": "SCHEDULED",
        "startAt": "2025-07-15T10:00:00Z",
        "endAt": "2025-07-15T22:00:00Z",
        "source": "https://kassel.de/events/summer-festival"
      }
    ],
    "image": {
      "contentUrl": "https://example.com/festival-image.jpg",
      "description": "Summer Festival 2025",
      "copyrightHolder": "© Stadt Kassel"
    }
  }'
```

### Minimal Example (Required Fields Only)

```bash
curl -X POST http://localhost:8080/api/v1/integrations/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Simple Event",
    "apiSource": "manual-entry",
    "location": {
      "locationName": "Event Location",
      "coordinates": {
        "latitude": 51.3167,
        "longitude": 9.5000
      }
    },
    "occurrences": [
      {
        "externalId": "event-001",
        "status": "SCHEDULED",
        "startAt": "2025-07-15T10:00:00Z",
        "endAt": "2025-07-15T18:00:00Z",
        "source": "manual"
      }
    ]
  }'
```

### Field Reference

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | ✅ Yes | Event title |
| `apiSource` | string | ✅ Yes | Source identifier (e.g., "manual-entry") |
| `location` | object | ✅ Yes | Location with coordinates |
| `occurrences` | array | ✅ Yes | At least one occurrence |
| `subTitle` | string | ❌ No | Subtitle/alternate name |
| `description` | string | ❌ No | Event description |
| `contactPoint` | object | ❌ No | Contact information |
| `offer` | object | ❌ No | Ticket/pricing info |
| `sourceCategories` | array | ❌ No | Category names (auto-created) |
| `image` | object | ❌ No | Image information |

### Multiple Occurrences (Recurring Events)

```json
{
  "title": "Weekly Market",
  "apiSource": "manual-entry",
  "location": { ... },
  "occurrences": [
    {
      "externalId": "market-2025-07-15",
      "status": "SCHEDULED",
      "startAt": "2025-07-15T08:00:00Z",
      "endAt": "2025-07-15T13:00:00Z",
      "source": "manual"
    },
    {
      "externalId": "market-2025-07-22",
      "status": "SCHEDULED",
      "startAt": "2025-07-22T08:00:00Z",
      "endAt": "2025-07-22T13:00:00Z",
      "source": "manual"
    }
  ]
}
```

---

## 📍 Method 2: Add POIs via API

### Endpoint
```
POST http://localhost:8080/api/v1/integrations/pois
```

### Complete Example

```bash
curl -X POST http://localhost:8080/api/v1/integrations/pois \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "externalId": "kassel-museum-001",
    "name": "Museum Fridericianum",
    "description": "Das Fridericianum ist eines der ältesten öffentlichen Museen Europas.",
    "apiSource": "manual-entry",
    "address": {
      "street": "Friedrichsplatz 18",
      "postalCode": "34117",
      "city": "Kassel"
    },
    "contactPoint": {
      "telephone": "+49 561 7072720",
      "email": "info@fridericianum.de",
      "contactPerson": "Museum Fridericianum"
    },
    "coordinates": {
      "latitude": 51.3167,
      "longitude": 9.5000
    },
    "url": "https://www.fridericianum.org",
    "sourceCategories": ["Museum", "Kultur", "Sehenswürdigkeit"],
    "accessibility": {
      "level": "FULLY_ACCESSIBLE",
      "info": "Rollstuhlgerecht, Aufzug vorhanden"
    },
    "image": {
      "contentUrl": "https://example.com/museum.jpg",
      "description": "Museum Fridericianum",
      "copyrightHolder": "© Stadt Kassel"
    }
  }'
```

### Minimal Example

```bash
curl -X POST http://localhost:8080/api/v1/integrations/pois \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "externalId": "poi-001",
    "name": "Simple POI",
    "apiSource": "manual-entry",
    "contactPoint": {
      "telephone": null,
      "email": null,
      "contactPerson": null
    },
    "coordinates": {
      "latitude": 51.3167,
      "longitude": 9.5000
    }
  }'
```

### Field Reference

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `externalId` | string | ✅ Yes | Unique identifier (max 100 chars) |
| `name` | string | ✅ Yes | POI name (max 200 chars) |
| `apiSource` | string | ✅ Yes | Source identifier |
| `contactPoint` | object | ✅ Yes | Contact info (can be empty) |
| `coordinates` | object | ✅ Yes | Latitude & longitude |
| `address` | object | ❌ No | Street address |
| `description` | string | ❌ No | Description (max 3000 chars) |
| `url` | string | ❌ No | Website URL |
| `sourceCategories` | array | ❌ No | Category names |
| `accessibility` | object | ❌ No | Accessibility info |
| `image` | object | ❌ No | Image information |

### Accessibility Levels

Valid values for `accessibility.level`:
- `"FULLY_ACCESSIBLE"` - Fully accessible
- `"PARTIALLY_ACCESSIBLE"` - Partially accessible
- `"NOT_ACCESSIBLE"` - Not accessible

---

## 🚗 Method 3: Add Parking Areas via API

### Endpoint
```
POST http://localhost:8080/api/v1/integrations/parking
```

### Complete Example

```bash
curl -X POST http://localhost:8080/api/v1/integrations/parking \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "externalId": "kassel-parking-001",
    "name": "Parkhaus Königsplatz",
    "displayName": "Parkhaus am Königsplatz",
    "status": "OPEN",
    "parkingType": "PARKING_GARAGE",
    "location": {
      "street": "Königsplatz",
      "postalCode": "34117",
      "city": "Kassel",
      "latitude": 51.3167,
      "longitude": 9.5000
    },
    "capacity": {
      "total": 250,
      "remaining": 180,
      "modifiedAt": "2025-01-27T10:00:00Z"
    },
    "accessibleTotalSpots": 10,
    "maximumAllowedHeight": "2.10 m",
    "description": [
      {
        "value": "Parkhaus in zentraler Lage",
        "language": "de"
      }
    ],
    "priceDescription": [
      {
        "value": "1€ pro Stunde, Tageskarte 8€",
        "language": "de"
      }
    ],
    "openingTimes": {
      "MONDAY": {
        "from": "06:00",
        "to": "22:00"
      },
      "TUESDAY": {
        "from": "06:00",
        "to": "22:00"
      },
      "WEDNESDAY": {
        "from": "06:00",
        "to": "22:00"
      },
      "THURSDAY": {
        "from": "06:00",
        "to": "22:00"
      },
      "FRIDAY": {
        "from": "06:00",
        "to": "22:00"
      },
      "SATURDAY": {
        "from": "08:00",
        "to": "20:00"
      },
      "SUNDAY": {
        "from": "10:00",
        "to": "18:00"
      }
    }
  }'
```

### Minimal Example

```bash
curl -X POST http://localhost:8080/api/v1/integrations/parking \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "externalId": "parking-001",
    "name": "Simple Parking",
    "displayName": "Simple Parking Area",
    "status": "OPEN",
    "parkingType": "PARKING_LOT",
    "location": {
      "street": "Main Street",
      "postalCode": "34117",
      "city": "Kassel",
      "latitude": 51.3167,
      "longitude": 9.5000
    }
  }'
```

### Field Reference

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `externalId` | string | ✅ Yes | Unique identifier |
| `name` | string | ✅ Yes | Parking name |
| `displayName` | string | ✅ Yes | Display name |
| `status` | enum | ✅ Yes | `OPEN`, `CLOSED`, `FULL` |
| `parkingType` | enum | ✅ Yes | `PARKING_LOT`, `PARKING_GARAGE`, etc. |
| `location` | object | ✅ Yes | Address & coordinates |
| `capacity` | object | ❌ No | Total & remaining spots |
| `openingTimes` | map | ❌ No | Opening hours by day |
| `description` | array | ❌ No | Multi-language descriptions |
| `priceDescription` | array | ❌ No | Pricing info |

### Parking Status Values
- `"OPEN"` - Open and available
- `"CLOSED"` - Closed
- `"FULL"` - Full

### Parking Type Values
- `"PARKING_LOT"` - Open parking lot
- `"PARKING_GARAGE"` - Parking garage
- `"ON_STREET"` - On-street parking
- `"UNDERGROUND"` - Underground parking

---

## 📝 Method 4: Bulk Import Script

Create a script to import multiple items at once:

### Example: `scripts/add-kassel-data.js`

```javascript
#!/usr/bin/env node

const https = require('https');
const http = require('http');

const API_BASE = 'http://localhost:8080/api/v1/integrations';
const TOKEN = process.env.API_TOKEN || 'YOUR_TOKEN_HERE';

// Kassel coordinates
const KASSEL_CENTER = {
  latitude: 51.3167,
  longitude: 9.5000
};

// Your events data
const events = [
  {
    title: "Kassel Summer Festival",
    apiSource: "manual-entry",
    location: {
      locationName: "Friedrichsplatz",
      coordinates: { latitude: 51.3167, longitude: 9.5000 }
    },
    occurrences: [{
      externalId: "summer-fest-001",
      status: "SCHEDULED",
      startAt: "2025-07-15T10:00:00Z",
      endAt: "2025-07-15T22:00:00Z",
      source: "manual"
    }]
  },
  // Add more events...
];

// Your POIs data
const pois = [
  {
    externalId: "kassel-museum-001",
    name: "Museum Fridericianum",
    apiSource: "manual-entry",
    contactPoint: { telephone: null, email: null, contactPerson: null },
    coordinates: { latitude: 51.3167, longitude: 9.5000 }
  },
  // Add more POIs...
];

// Your parking data
const parking = [
  {
    externalId: "kassel-parking-001",
    name: "Parkhaus Königsplatz",
    displayName: "Parkhaus am Königsplatz",
    status: "OPEN",
    parkingType: "PARKING_GARAGE",
    location: {
      street: "Königsplatz",
      postalCode: "34117",
      city: "Kassel",
      latitude: 51.3167,
      longitude: 9.5000
    }
  },
  // Add more parking...
];

function makeRequest(endpoint, data) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${API_BASE}${endpoint}`);
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TOKEN}`
      }
    };

    const req = http.request(url, options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(JSON.parse(body));
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${body}`));
        }
      });
    });

    req.on('error', reject);
    req.write(JSON.stringify(data));
    req.end();
  });
}

async function importData() {
  console.log('Starting data import...\n');

  // Import events
  console.log('Importing events...');
  for (const event of events) {
    try {
      const result = await makeRequest('/events', event);
      console.log(`✅ Event created: ${event.title}`);
    } catch (error) {
      console.error(`❌ Failed to create event "${event.title}":`, error.message);
    }
    await new Promise(resolve => setTimeout(resolve, 500)); // Rate limiting
  }

  // Import POIs
  console.log('\nImporting POIs...');
  for (const poi of pois) {
    try {
      const result = await makeRequest('/pois', poi);
      console.log(`✅ POI created: ${poi.name}`);
    } catch (error) {
      console.error(`❌ Failed to create POI "${poi.name}":`, error.message);
    }
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // Import parking
  console.log('\nImporting parking areas...');
  for (const area of parking) {
    try {
      const result = await makeRequest('/parking', area);
      console.log(`✅ Parking created: ${area.name}`);
    } catch (error) {
      console.error(`❌ Failed to create parking "${area.name}":`, error.message);
    }
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('\n✅ Import complete!');
}

// Run import
importData().catch(console.error);
```

**Run it:**
```bash
export API_TOKEN="your_token_here"
node scripts/add-kassel-data.js
```

---

## 🌐 Method 5: CMS Frontend (Mixed - Some Can Create, Others Cannot)

⚠️ **Important:** The CMS frontend has **inconsistent** create/edit capabilities:

### ✅ What You CAN Create via CMS Frontend:

1. **News** ✅
   - Route: `/news/create`
   - Full create/edit form available
   - Can upload images, set categories, etc.

2. **Citizen Services** ✅
   - Route: `/citizen-services/create`
   - Full create form available
   - Can set visibility, favorites, etc.

### ❌ What You CANNOT Create via CMS Frontend:

1. **Events** ❌
   - No `/events/create` route exists
   - Can only view events and manage categories
   - **Why?** Events are expected to come from external APIs (calendar systems)

2. **POIs** ❌
   - No create route exists
   - Can view, delete, but not create
   - **Why?** POIs are expected to come from external APIs

3. **Parking** ❌
   - No frontend interface at all
   - **Why?** Parking data comes from real-time APIs

### What the CMS Frontend CAN Do for Events/POIs:

1. **View Events:**
   - List all events
   - View event details
   - Manage event categories

2. **View POIs:**
   - List all POIs
   - View POI details
   - Delete POIs
   - Manage POI categories

### How to Access CMS Frontend:

1. **Start CMS Frontend:**
   ```bash
   cd urbo-cms/frontend
   npm start
   ```

2. **Access CMS:**
   - Open `http://localhost:4200` (or configured port)
   - Login with admin credentials

3. **Navigate to:**
   - **Events:** `/events` - View events only
   - **POIs:** `/pois` - View and delete POIs
   - **Categories:** `/events/categories` or `/pois/categories` - Create/manage categories

### Why This Inconsistency?

**Design Decision:** The system was built with different assumptions:
- **News & Citizen Services:** Content managers create these manually → Forms provided ✅
- **Events, POIs, Parking:** Expected to come from external APIs → No forms ❌

This is an **architectural inconsistency** - there's no technical reason events/POIs can't have create forms like news does.

### Want to Add Create Forms for Events/POIs?

If you want to add create/edit forms for events and POIs (like news has), you would need to:
1. Create form components (similar to `news-form.component.ts`)
2. Add routes (e.g., `/events/create`, `/pois/create`)
3. Add "Create" buttons to the list pages
4. Use the existing push-integration API endpoints

**For now, to add events/POIs/parking, you must use:**
- ✅ **API Endpoints** (Method 1) - Recommended
- ✅ **Bulk Import Script** (Method 4)
- ✅ **Direct Database** (Method 6) - Advanced

---

## 🗄️ Method 6: Direct Database Insertion (Advanced)

⚠️ **Warning:** Direct database insertion bypasses business logic and validation. Use only if necessary.

### Connect to Database

```bash
docker exec -it urbo-backend-postgres psql -U postgres -d urbo
```

### Insert Event

```sql
-- Insert event
INSERT INTO event (
  id, title, sub_title, description, api_source,
  location_location_name, location_coordinates_latitude, location_coordinates_longitude,
  latest_date_created, latest_start_date_date, latest_start_date_time
)
VALUES (
  gen_random_uuid(),
  'Kassel Summer Festival',
  'Sommerfest 2025',
  'Großes Festival in der Innenstadt',
  'manual-entry',
  'Friedrichsplatz',
  51.3167,
  9.5000,
  NOW(),
  '2025-07-15',
  '10:00:00'
)
RETURNING id;

-- Insert event occurrence (use the event_id from above)
INSERT INTO event_occurrence (
  id, event_id, external_id, status,
  start_date, start_time, end_date, end_time,
  date_created, source
)
VALUES (
  gen_random_uuid(),
  'EVENT_UUID_FROM_ABOVE',
  'kassel-summer-001',
  'SCHEDULED',
  '2025-07-15',
  '10:00:00',
  '2025-07-15',
  '22:00:00',
  NOW(),
  'manual'
);
```

### Insert POI

```sql
INSERT INTO poi (
  id, external_id, name, description, api_source,
  location_coordinates_latitude, location_coordinates_longitude,
  location_street, location_postal_code, location_city,
  date_modified
)
VALUES (
  gen_random_uuid(),
  'kassel-museum-001',
  'Museum Fridericianum',
  'Ältestes öffentliches Museum Europas',
  'manual-entry',
  51.3167,
  9.5000,
  'Friedrichsplatz 18',
  '34117',
  'Kassel',
  NOW()
);
```

### Insert Parking

```sql
INSERT INTO parking_area (
  id, external_id, name, display_name, status, parking_type,
  location_address_street, location_address_postal_code, location_address_city,
  location_coordinates_latitude, location_coordinates_longitude,
  capacity_total, capacity_remaining, capacity_modified_at
)
VALUES (
  gen_random_uuid(),
  'kassel-parking-001',
  'Parkhaus Königsplatz',
  'Parkhaus am Königsplatz',
  'OPEN',
  'PARKING_GARAGE',
  'Königsplatz',
  '34117',
  'Kassel',
  51.3167,
  9.5000,
  250,
  180,
  NOW()
);
```

---

## ✅ Verify Your Data

### Check via API

```bash
# Get all events
curl http://localhost:8080/v1/events

# Get all POIs
curl http://localhost:8080/v1/pois

# Get all parking areas
curl http://localhost:8080/v1/parking
```

### Check Database

```bash
# Count events
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"

# View events
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT title, location_location_name FROM event LIMIT 10;"

# Count POIs
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM poi;"

# Count parking
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM parking_area;"
```

### Check Frontend App

1. Start the app: `npm start` or `ng serve`
2. Open in browser
3. Navigate to Events, POIs, or Map page
4. Verify your data appears

---

## 🐛 Troubleshooting

### Error: 401 Unauthorized
**Solution:** Check your authentication token. Get a new one if expired.

### Error: 403 Forbidden
**Solution:** Your user doesn't have `PUSH_INTEGRATION` role. Check permissions.

### Error: Validation Failed
**Solution:** Check required fields. See field reference tables above.

### Error: Duplicate External ID
**Solution:** Change the `externalId` - it must be unique.

### Data Not Appearing in Frontend
**Solution:**
1. Check if data exists in database
2. Verify API returns data: `curl http://localhost:8080/v1/events`
3. Check frontend app is connected to correct backend
4. Clear browser cache

---

## 📚 Additional Resources

- **Database Schema:** See `urbo-cms/backend/urbo-core/src/main/resources/db/migration/`
- **API Controllers:** See `urbo-cms/backend/urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/`
- **DTOs:** See `urbo-cms/backend/urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/*/dto/`

---

**Last Updated:** 2025-01-27
