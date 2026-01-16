#!/usr/bin/env node

/**
 * Template script for adding Kassel data manually
 * 
 * Usage:
 *   1. Fill in your data below
 *   2. Set API_TOKEN environment variable: export API_TOKEN="your_token"
 *   3. Run: node scripts/add-kassel-data-template.js
 */

const http = require('http');

// ============================================
// CONFIGURATION
// ============================================

const API_BASE = process.env.API_BASE || 'http://localhost:8080/api/v1/integrations';
const TOKEN = process.env.API_TOKEN || 'YOUR_TOKEN_HERE';

// Kassel center coordinates
const KASSEL_CENTER = {
  latitude: 51.3167,
  longitude: 9.5000
};

// ============================================
// YOUR DATA - EDIT BELOW
// ============================================

// Add your events here
const events = [
  {
    title: "Kassel Summer Festival 2025",
    subTitle: "Sommerfest in der Innenstadt",
    description: "Großes Sommerfestival mit Musik, Kunst und kulinarischen Köstlichkeiten.",
    apiSource: "manual-entry",
    location: {
      locationName: "Friedrichsplatz",
      streetAddress: "Friedrichsplatz",
      postalCode: "34117",
      city: "Kassel",
      coordinates: {
        latitude: 51.3167,
        longitude: 9.5000
      }
    },
    contactPoint: {
      name: "Stadt Kassel",
      telephone: "+49 561 123456",
      email: "events@kassel.de"
    },
    sourceCategories: ["Festival", "Musik", "Kultur"],
    occurrences: [
      {
        externalId: "kassel-summer-2025-001",
        status: "SCHEDULED",
        startAt: "2025-07-15T10:00:00Z",
        endAt: "2025-07-15T22:00:00Z",
        source: "manual"
      }
    ]
  },
  // Add more events here...
];

// Add your POIs here
const pois = [
  {
    externalId: "kassel-museum-fridericianum",
    name: "Museum Fridericianum",
    description: "Das Fridericianum ist eines der ältesten öffentlichen Museen Europas.",
    apiSource: "manual-entry",
    address: {
      street: "Friedrichsplatz 18",
      postalCode: "34117",
      city: "Kassel"
    },
    contactPoint: {
      telephone: "+49 561 7072720",
      email: "info@fridericianum.de",
      contactPerson: "Museum Fridericianum"
    },
    coordinates: {
      latitude: 51.3167,
      longitude: 9.5000
    },
    url: "https://www.fridericianum.org",
    sourceCategories: ["Museum", "Kultur", "Sehenswürdigkeit"],
    accessibility: {
      level: "FULLY_ACCESSIBLE",
      info: "Rollstuhlgerecht, Aufzug vorhanden"
    }
  },
  // Add more POIs here...
];

// Add your parking areas here
const parking = [
  {
    externalId: "kassel-parking-koenigsplatz",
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
    },
    capacity: {
      total: 250,
      remaining: 180,
      modifiedAt: new Date().toISOString()
    },
    openingTimes: {
      MONDAY: { from: "06:00", to: "22:00" },
      TUESDAY: { from: "06:00", to: "22:00" },
      WEDNESDAY: { from: "06:00", to: "22:00" },
      THURSDAY: { from: "06:00", to: "22:00" },
      FRIDAY: { from: "06:00", to: "22:00" },
      SATURDAY: { from: "08:00", to: "20:00" },
      SUNDAY: { from: "10:00", to: "18:00" }
    }
  },
  // Add more parking areas here...
];

// ============================================
// HELPER FUNCTIONS - DON'T EDIT BELOW
// ============================================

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
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            resolve(body); // Return as string if not JSON
          }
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

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function importData() {
  console.log('🚀 Starting data import for Kassel...\n');
  console.log(`API Base: ${API_BASE}\n`);

  let successCount = 0;
  let errorCount = 0;

  // Import events
  if (events.length > 0) {
    console.log(`📅 Importing ${events.length} event(s)...`);
    for (const event of events) {
      try {
        await makeRequest('/events', event);
        console.log(`  ✅ Event: "${event.title}"`);
        successCount++;
      } catch (error) {
        console.error(`  ❌ Event "${event.title}": ${error.message}`);
        errorCount++;
      }
      await sleep(500); // Rate limiting
    }
    console.log('');
  }

  // Import POIs
  if (pois.length > 0) {
    console.log(`📍 Importing ${pois.length} POI(s)...`);
    for (const poi of pois) {
      try {
        await makeRequest('/pois', poi);
        console.log(`  ✅ POI: "${poi.name}"`);
        successCount++;
      } catch (error) {
        console.error(`  ❌ POI "${poi.name}": ${error.message}`);
        errorCount++;
      }
      await sleep(500);
    }
    console.log('');
  }

  // Import parking
  if (parking.length > 0) {
    console.log(`🚗 Importing ${parking.length} parking area(s)...`);
    for (const area of parking) {
      try {
        await makeRequest('/parking', area);
        console.log(`  ✅ Parking: "${area.name}"`);
        successCount++;
      } catch (error) {
        console.error(`  ❌ Parking "${area.name}": ${error.message}`);
        errorCount++;
      }
      await sleep(500);
    }
    console.log('');
  }

  // Summary
  console.log('='.repeat(50));
  console.log(`✅ Successfully imported: ${successCount}`);
  if (errorCount > 0) {
    console.log(`❌ Failed: ${errorCount}`);
  }
  console.log('='.repeat(50));
}

// ============================================
// RUN IMPORT
// ============================================

if (require.main === module) {
  if (TOKEN === 'YOUR_TOKEN_HERE') {
    console.error('❌ Error: Please set API_TOKEN environment variable');
    console.error('   Example: export API_TOKEN="your_token_here"');
    process.exit(1);
  }

  importData().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

module.exports = { importData, makeRequest };
