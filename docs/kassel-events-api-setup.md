# Kassel Events API Setup Guide

## 🔍 Current Situation

**Soest API:** `https://kalender-soest.de/api/kalender` ✅ (Working)  
**Kassel API:** ❌ (Not Found - No public API available)

---

## 📋 Required API Format

Based on the Soest implementation, your Kassel events API should return **JSON-LD (Schema.org)** format. Here's the expected structure:

### Expected API Response Format

The API should return an array of event objects in Schema.org JSON-LD format:

```json
[
  {
    "@context": "https://schema.org",
    "@type": "Event",
    "identifier": "unique-event-id",
    "name": "Event Name",
    "alternateName": "Optional Subtitle",
    "keywords": ["Category1", "Category2"],
    "url": "https://event-url.com",
    "location": {
      "@type": "Place",
      "name": "Venue Name",
      "longitude": 9.5,
      "latitude": 51.3,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Kassel",
        "postalCode": "34117",
        "streetAddress": "Street Address"
      }
    },
    "about": {
      "@type": "CreativeWork",
      "dateCreated": "2025-01-01 10:00:00",
      "dateModified": "2025-01-02 15:30:00"
    },
    "eventStatus": "scheduled",
    "startDate": "2025-01-15T10:00:00",
    "endDate": "2025-01-15T18:00:00",
    "eventAttendanceMode": "offline",
    "image": [
      {
        "@type": "ImageObject",
        "contentUrl": "https://image-url.jpg",
        "description": "Image description",
        "copyrightHolder": "© Copyright"
      }
    ],
    "description": "Event description text",
    "organizer": {
      "@type": "Organization",
      "name": "Organizer Name",
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "contact@example.com",
        "telephone": "+49 561 123456"
      }
    },
    "offers": null,
    "subevent": [],
    "superEvent": null
  }
]
```

### Required Fields (Minimum)

For the Node-RED transformation to work, these fields are **required**:

- `identifier` - Unique event ID
- `name` - Event title
- `url` - Event URL
- `startDate` - Start date (ISO format: `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm:ss`)
- `location.name` - Venue name
- `location.latitude` - Latitude coordinate
- `location.longitude` - Longitude coordinate
- `about.dateCreated` - Creation date

### Optional but Recommended Fields

- `endDate` - End date (if missing, defaults to 23:59:59)
- `description` - Event description
- `keywords` - Array of category strings
- `image` - Array of image objects
- `organizer` - Organizer information
- `alternateName` - Subtitle or alternate name

---

## 🔄 Node-RED Transformation Details

**File:** `node-red-flows/events.json`  
**Function:** "Transform to Entities" (line 499)

### What the Transformation Does

1. **Validates** events (skips if missing `name` or `url`)
2. **Extracts categories** from `keywords` field
3. **Handles dates** - Adds default times if only date provided
4. **Converts to Berlin timezone** using `toBerlinTime()` function
5. **Maps to FIWARE format** for Orion Context Broker

### Key Transformations

```javascript
// Date handling
startDate: ensureFullDateTime(item.startDate, "00:00:00")
endDate: ensureFullDateTime(item.endDate, "23:59:59")

// Category extraction
if (Array.isArray(item.keywords)) {
    categoryArray.push(...item.keywords);
}

// Location coordinates
location: {
    coordinates: [item.location.latitude, item.location.longitude]
}
```

---

## 🎯 Options for Kassel

### Option 1: Contact Kassel City Administration (Recommended)

**Contact Information:**
- **Website:** https://www.kassel.de
- **Event Calendar:** https://www.kassel.de/veranstaltungskalender.php
- **Contact Form:** Check kassel.de for contact information

**Email Template:**

```
Subject: API-Zugriff auf Veranstaltungskalender für Kassel City App

Sehr geehrte Damen und Herren,

wir entwickeln eine mobile Stadt-App für Kassel (ähnlich der Soest-App) 
und benötigen Zugriff auf Veranstaltungsdaten im maschinenlesbaren Format.

Die Stadt Soest stellt bereits eine API unter https://kalender-soest.de/api/kalender 
zur Verfügung, die JSON-LD (Schema.org) Format zurückgibt.

Könnten Sie uns bitte mitteilen:
1. Gibt es bereits eine API für den Kasseler Veranstaltungskalender?
2. Falls nicht, wäre es möglich, eine API bereitzustellen?
3. Gibt es alternative Datenexport-Möglichkeiten (JSON, RSS, iCal)?

Wir würden uns über eine Rückmeldung sehr freuen.

Mit freundlichen Grüßen,
[Ihr Name]
[Ihre Organisation]
```

### Option 2: Check for RSS/Atom Feeds

Check if Kassel's calendar provides RSS or Atom feeds:
- Look for `<link rel="alternate" type="application/rss+xml">` in the HTML
- Try URLs like:
  - `https://www.kassel.de/veranstaltungskalender.rss`
  - `https://www.kassel.de/veranstaltungen.rss`
  - `https://www.kassel.de/feed`

If RSS is available, you'll need to add an RSS parser to Node-RED.

### Option 3: Check visit.kassel.de

The tourism site might have an API:
- Check: https://visit.kassel.de
- Look for developer documentation
- Check network requests in browser DevTools

### Option 4: Web Scraping (Last Resort)

⚠️ **Only if allowed by terms of service and robots.txt**

If no API is available, you could:
1. Scrape the HTML calendar page
2. Parse the data
3. Transform to the required format

**Note:** This requires:
- Permission from the city
- Respecting rate limits
- Handling HTML changes
- More maintenance overhead

---

## 🛠️ Implementation Steps (Once API is Available)

### Step 1: Update Node-RED Flow

**File:** `node-red-flows/events.json`

**Line 407:** Change the URL:
```json
{
  "name": "GET Veranstaltungen",
  "method": "GET",
  "url": "https://your-kassel-api.com/api/kalender"  // Update this
}
```

### Step 2: Adapt Transformation Function (if needed)

**Line 499:** Update the transformation if Kassel's API format differs:

```javascript
// If Kassel API uses different field names, map them:
const kasselEvent = {
    identifier: item.id || item.identifier,
    name: item.title || item.name,
    // ... map other fields
};
```

### Step 3: Test the Flow

1. Import the updated `events.json` into Node-RED
2. Trigger the flow manually
3. Check the output in the debug panel
4. Verify data appears in Orion Context Broker

### Step 4: Update Documentation

Update `docs/add-new-village-guide.md` with Kassel-specific information.

---

## 📊 Current Soest API Example

Here's what the Soest API returns (from actual response):

```json
{
  "@context": "https://schema.org",
  "@type": "ExhibitionEvent",
  "identifier": "dfx-47674",
  "name": "(im)prévu. Konstruktionen zwischen System und Abweichung",
  "keywords": ["Ausstellung", "Kultur", "Kunst"],
  "url": "https://kalender-soest.de/?dfxid=47674",
  "location": {
    "@type": "Place",
    "name": "RAUM SCHROTH",
    "longitude": 8.1149874,
    "latitude": 51.5696791,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Soest",
      "postalCode": "59494",
      "streetAddress": "Thomästraße 1"
    }
  },
  "startDate": "2026-01-13",
  "endDate": "2026-01-13",
  "description": "Event description...",
  "organizer": {
    "@type": "Organization",
    "name": "Stiftung Konzeptuelle Kunst",
    "contactPoint": {
      "@type": "ContactPoint",
      "email": "info@skk-soest.de"
    }
  }
}
```

---

## 🔗 Useful Links

- **Kassel Event Calendar:** https://www.kassel.de/veranstaltungskalender.php
- **Kassel Events Page:** https://www.kassel.de/Veranstaltungen
- **Visit Kassel:** https://visit.kassel.de
- **Schema.org Event:** https://schema.org/Event
- **Soest Calendar API:** https://kalender-soest.de/api/kalender

---

## 📝 Next Steps

1. ✅ **Contact Kassel city administration** (use email template above)
2. ✅ **Check for RSS/Atom feeds** on kassel.de
3. ✅ **Investigate visit.kassel.de** for API access
4. ⏳ **Wait for response** from city administration
5. ⏳ **Implement API integration** once available
6. ⏳ **Test and deploy** to production

---

**Last Updated:** 2025-01-27  
**Status:** Waiting for API access from Kassel city administration
