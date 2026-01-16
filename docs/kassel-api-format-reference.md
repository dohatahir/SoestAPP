# Kassel Events API Format Reference

## Quick Reference: Required API Response Format

This document provides a quick reference for the exact API format needed for Kassel events integration.

---

## API Endpoint Requirements

- **Method:** GET
- **Response Format:** JSON array of Schema.org Event objects
- **Content-Type:** `application/json` or `application/ld+json`

---

## Minimum Required Fields

Every event object **MUST** have these fields:

```json
{
  "identifier": "string",      // Unique event ID (required)
  "name": "string",            // Event title (required)
  "url": "string",             // Event URL (required)
  "startDate": "string",       // ISO date: "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm:ss" (required)
  "location": {                 // Location object (required)
    "name": "string",          // Venue name (required)
    "latitude": number,        // Latitude (required)
    "longitude": number,       // Longitude (required)
    "address": {               // Address object (optional but recommended)
      "addressLocality": "string",
      "postalCode": "string",
      "streetAddress": "string"
    }
  },
  "about": {                   // Metadata object (required)
    "dateCreated": "string"    // ISO datetime: "YYYY-MM-DD HH:mm:ss" (required)
  }
}
```

---

## Complete Field Reference

### Top-Level Fields

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `identifier` | string | ✅ Yes | Unique event identifier | `"event-123"` |
| `name` | string | ✅ Yes | Event title | `"Summer Festival"` |
| `alternateName` | string | ❌ No | Subtitle or alternate name | `"Kassel Summer 2025"` |
| `url` | string | ✅ Yes | Event URL | `"https://kassel.de/event/123"` |
| `keywords` | array/object | ❌ No | Event categories | `["Kultur", "Musik"]` |
| `startDate` | string | ✅ Yes | Start date/time (ISO) | `"2025-07-15T10:00:00"` |
| `endDate` | string | ❌ No | End date/time (ISO) | `"2025-07-15T18:00:00"` |
| `description` | string | ❌ No | Event description | `"A great event..."` |
| `eventStatus` | string | ❌ No | Status | `"scheduled"` |
| `image` | array | ❌ No | Array of image objects | See below |
| `organizer` | object | ❌ No | Organizer info | See below |
| `location` | object | ✅ Yes | Location info | See below |
| `about` | object | ✅ Yes | Metadata | See below |

### Location Object

```json
{
  "@type": "Place",
  "name": "Venue Name",              // Required
  "latitude": 51.3167,               // Required
  "longitude": 9.5000,               // Required
  "address": {                        // Optional
    "@type": "PostalAddress",
    "addressLocality": "Kassel",
    "postalCode": "34117",
    "streetAddress": "Königsplatz 1"
  }
}
```

### Image Object

```json
{
  "@type": "ImageObject",
  "contentUrl": "https://example.com/image.jpg",
  "description": "Image description",
  "copyrightHolder": "© Copyright"
}
```

### Organizer Object

```json
{
  "@type": "Organization",
  "name": "Organizer Name",
  "contactPoint": {
    "@type": "ContactPoint",
    "email": "contact@example.com",
    "telephone": "+49 561 123456"
  }
}
```

### About Object (Metadata)

```json
{
  "@type": "CreativeWork",
  "dateCreated": "2025-01-01 10:00:00",    // Required
  "dateModified": "2025-01-02 15:30:00"    // Optional
}
```

---

## Date Format Examples

### Date Only (All-Day Events)
```json
"startDate": "2025-07-15"
"endDate": "2025-07-15"
```
**Note:** Node-RED will add default times:
- Start: `00:00:00`
- End: `23:59:59`

### Date with Time
```json
"startDate": "2025-07-15T10:00:00"
"endDate": "2025-07-15T18:00:00"
```

### Date with Timezone
```json
"startDate": "2025-07-15T10:00:00+02:00"
```

---

## Keywords/Categories Format

### Array Format (Preferred)
```json
"keywords": ["Kultur", "Musik", "Festival"]
```

### Object Format (Also Supported)
```json
"keywords": {
  "0": "Kultur",
  "1": "Musik",
  "2": "Festival"
}
```

---

## Complete Example

```json
[
  {
    "@context": "https://schema.org",
    "@type": "Event",
    "identifier": "kassel-event-001",
    "name": "Kassel Summer Festival",
    "alternateName": "Sommerfest 2025",
    "keywords": ["Festival", "Musik", "Kultur"],
    "url": "https://kassel.de/events/summer-festival",
    "location": {
      "@type": "Place",
      "name": "Königsplatz",
      "latitude": 51.3167,
      "longitude": 9.5000,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Kassel",
        "postalCode": "34117",
        "streetAddress": "Königsplatz 1"
      }
    },
    "about": {
      "@type": "CreativeWork",
      "dateCreated": "2025-01-15 10:00:00",
      "dateModified": "2025-01-20 14:30:00"
    },
    "eventStatus": "scheduled",
    "startDate": "2025-07-15T10:00:00",
    "endDate": "2025-07-15T22:00:00",
    "eventAttendanceMode": "offline",
    "image": [
      {
        "@type": "ImageObject",
        "contentUrl": "https://kassel.de/images/festival.jpg",
        "description": "Summer Festival 2025",
        "copyrightHolder": "© Stadt Kassel"
      }
    ],
    "description": "Das große Sommerfestival in Kassel mit Musik, Kunst und Kultur.",
    "organizer": {
      "@type": "Organization",
      "name": "Stadt Kassel",
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "events@kassel.de",
        "telephone": "+49 561 123456"
      }
    },
    "offers": null,
    "subevent": [],
    "superEvent": null
  }
]
```

---

## Validation Rules

The Node-RED transformation will **skip** events that:
- ❌ Missing `name` field
- ❌ Missing `url` field

Events will be processed even if optional fields are missing (they'll be set to `null` or default values).

---

## Testing Your API

### 1. Test API Response

```bash
curl https://your-kassel-api.com/api/kalender
```

### 2. Validate JSON Structure

Ensure response is valid JSON array:
```json
[{...}, {...}]
```

### 3. Check Required Fields

Verify each event has:
- ✅ `identifier`
- ✅ `name`
- ✅ `url`
- ✅ `startDate`
- ✅ `location.name`
- ✅ `location.latitude`
- ✅ `location.longitude`
- ✅ `about.dateCreated`

### 4. Test in Node-RED

1. Import `events.json` flow
2. Update URL to your Kassel API
3. Trigger flow manually
4. Check debug output for errors

---

## Common Issues & Solutions

### Issue: Dates not parsing correctly
**Solution:** Use ISO 8601 format: `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm:ss`

### Issue: Missing coordinates
**Solution:** Ensure `location.latitude` and `location.longitude` are numbers, not strings

### Issue: Categories not appearing
**Solution:** Ensure `keywords` is an array: `["Cat1", "Cat2"]` not a string

### Issue: Images not showing
**Solution:** Ensure `image` is an array with at least one object containing `contentUrl`

---

**Last Updated:** 2025-01-27
