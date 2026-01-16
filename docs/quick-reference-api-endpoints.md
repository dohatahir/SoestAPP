# Quick Reference: API Endpoints for Manual Data Entry

## 🔐 Authentication

All endpoints require Bearer token authentication:
```bash
Authorization: Bearer YOUR_TOKEN_HERE
```

---

## 📅 Events

### Create Event
```bash
POST /api/v1/integrations/events
```

**Minimal Request:**
```json
{
  "title": "Event Title",
  "apiSource": "manual-entry",
  "location": {
    "locationName": "Location Name",
    "coordinates": {
      "latitude": 51.3167,
      "longitude": 9.5000
    }
  },
  "occurrences": [
    {
      "externalId": "unique-id",
      "status": "SCHEDULED",
      "startAt": "2025-07-15T10:00:00Z",
      "endAt": "2025-07-15T18:00:00Z",
      "source": "manual"
    }
  ]
}
```

**Full Request:**
```json
{
  "title": "Event Title",
  "subTitle": "Subtitle",
  "description": "Description",
  "apiSource": "manual-entry",
  "location": {
    "locationName": "Location",
    "streetAddress": "Street",
    "postalCode": "34117",
    "city": "Kassel",
    "coordinates": { "latitude": 51.3167, "longitude": 9.5000 }
  },
  "contactPoint": {
    "name": "Name",
    "telephone": "+49 561 123456",
    "email": "email@example.com"
  },
  "offer": {
    "url": "https://example.com",
    "price": "Free",
    "availability": "available"
  },
  "sourceCategories": ["Category1", "Category2"],
  "occurrences": [
    {
      "externalId": "event-001",
      "status": "SCHEDULED",
      "startAt": "2025-07-15T10:00:00Z",
      "endAt": "2025-07-15T18:00:00Z",
      "source": "manual"
    }
  ],
  "image": {
    "contentUrl": "https://example.com/image.jpg",
    "description": "Image description",
    "copyrightHolder": "© Copyright"
  }
}
```

**Status Values:** `SCHEDULED`, `CANCELLED`, `POSTPONED`

---

## 📍 POIs

### Create POI
```bash
POST /api/v1/integrations/pois
```

**Minimal Request:**
```json
{
  "externalId": "poi-001",
  "name": "POI Name",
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
}
```

**Full Request:**
```json
{
  "externalId": "poi-001",
  "name": "POI Name",
  "description": "Description",
  "apiSource": "manual-entry",
  "address": {
    "street": "Street Address",
    "postalCode": "34117",
    "city": "Kassel"
  },
  "contactPoint": {
    "telephone": "+49 561 123456",
    "email": "contact@example.com",
    "contactPerson": "Contact Person"
  },
  "coordinates": {
    "latitude": 51.3167,
    "longitude": 9.5000
  },
  "url": "https://example.com",
  "sourceCategories": ["Category1", "Category2"],
  "accessibility": {
    "level": "FULLY_ACCESSIBLE",
    "info": "Accessibility info"
  },
  "image": {
    "contentUrl": "https://example.com/image.jpg",
    "description": "Image description",
    "copyrightHolder": "© Copyright"
  }
}
```

**Accessibility Levels:** `FULLY_ACCESSIBLE`, `PARTIALLY_ACCESSIBLE`, `NOT_ACCESSIBLE`

---

## 🚗 Parking

### Create Parking Area
```bash
POST /api/v1/integrations/parking
```

**Minimal Request:**
```json
{
  "externalId": "parking-001",
  "name": "Parking Name",
  "displayName": "Display Name",
  "status": "OPEN",
  "parkingType": "PARKING_LOT",
  "location": {
    "street": "Street",
    "postalCode": "34117",
    "city": "Kassel",
    "latitude": 51.3167,
    "longitude": 9.5000
  }
}
```

**Full Request:**
```json
{
  "externalId": "parking-001",
  "name": "Parking Name",
  "displayName": "Display Name",
  "status": "OPEN",
  "parkingType": "PARKING_GARAGE",
  "location": {
    "street": "Street",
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
    { "value": "Description", "language": "de" }
  ],
  "priceDescription": [
    { "value": "1€ per hour", "language": "de" }
  ],
  "openingTimes": {
    "MONDAY": { "from": "06:00", "to": "22:00" },
    "TUESDAY": { "from": "06:00", "to": "22:00" },
    "WEDNESDAY": { "from": "06:00", "to": "22:00" },
    "THURSDAY": { "from": "06:00", "to": "22:00" },
    "FRIDAY": { "from": "06:00", "to": "22:00" },
    "SATURDAY": { "from": "08:00", "to": "20:00" },
    "SUNDAY": { "from": "10:00", "to": "18:00" }
  }
}
```

**Status Values:** `OPEN`, `CLOSED`, `FULL`  
**Parking Types:** `PARKING_LOT`, `PARKING_GARAGE`, `ON_STREET`, `UNDERGROUND`

---

## 📋 Quick cURL Examples

### Add Event
```bash
curl -X POST http://localhost:8080/api/v1/integrations/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "My Event",
    "apiSource": "manual-entry",
    "location": {
      "locationName": "Location",
      "coordinates": { "latitude": 51.3167, "longitude": 9.5000 }
    },
    "occurrences": [{
      "externalId": "event-001",
      "status": "SCHEDULED",
      "startAt": "2025-07-15T10:00:00Z",
      "endAt": "2025-07-15T18:00:00Z",
      "source": "manual"
    }]
  }'
```

### Add POI
```bash
curl -X POST http://localhost:8080/api/v1/integrations/pois \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "externalId": "poi-001",
    "name": "My POI",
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

### Add Parking
```bash
curl -X POST http://localhost:8080/api/v1/integrations/parking \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "externalId": "parking-001",
    "name": "My Parking",
    "displayName": "My Parking Area",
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

---

## ✅ Verify Data

### Get All Events
```bash
curl http://localhost:8080/v1/events
```

### Get All POIs
```bash
curl http://localhost:8080/v1/pois
```

### Get All Parking
```bash
curl http://localhost:8080/v1/parking
```

---

## 🐛 Common Errors

| Error | Solution |
|-------|----------|
| `401 Unauthorized` | Check your token |
| `403 Forbidden` | Check user permissions |
| `400 Bad Request` | Check required fields |
| `409 Conflict` | External ID already exists |

---

**See full guide:** `docs/manual-data-entry-guide.md`
