#!/usr/bin/env node

/**
 * Script to populate the database with Hamburg city data
 * 
 * This script creates sample data for:
 * - Events (Hamburg events with occurrences)
 * - News (Hamburg news articles)
 * - Parking Areas (Hamburg parking locations)
 * - POIs (Points of Interest in Hamburg)
 * - Citizen Services (Hamburg citizen services)
 * 
 * Usage:
 *   node scripts/populate-hamburg-data.js [--api-url http://localhost:8080] [--keycloak-url http://localhost:8090]
 */

const http = require('http');
const https = require('https');

// Configuration
const args = process.argv.slice(2);
let apiBaseUrl = 'http://localhost:8080';
let keycloakUrl = 'http://localhost:8090';
let token = null;

// Parse command line arguments
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--api-url' && args[i + 1]) {
    apiBaseUrl = args[i + 1];
    i++;
  } else if (args[i] === '--keycloak-url' && args[i + 1]) {
    keycloakUrl = args[i + 1];
    i++;
  } else if (args[i] === '--token' && args[i + 1]) {
    token = args[i + 1];
    i++;
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log(`
Usage: node scripts/populate-hamburg-data.js [options]

Options:
  --api-url URL        API base URL (default: http://localhost:8080)
  --keycloak-url URL   Keycloak URL (default: http://localhost:8090)
  --token TOKEN        Authentication token (if not provided, will fetch from Keycloak)
  --help, -h          Show this help message

Example:
  node scripts/populate-hamburg-data.js
    `);
    process.exit(0);
  }
}

// Hamburg coordinates (city center)
const HAMBURG_CENTER = {
  latitude: 53.5511,
  longitude: 9.9937
};

// Helper function to make HTTP requests
function makeRequest(url, method, data, headers = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = client.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve({
              statusCode: res.statusCode,
              data: responseData ? JSON.parse(responseData) : null
            });
          } catch (e) {
            resolve({
              statusCode: res.statusCode,
              data: responseData
            });
          }
        } else {
          reject({
            statusCode: res.statusCode,
            message: responseData || `HTTP ${res.statusCode}`
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Get authentication token from Keycloak
async function getToken() {
  if (token) {
    return token;
  }

  console.log('🔐 Getting authentication token from Keycloak...');
  
  try {
    const tokenUrl = `${keycloakUrl}/realms/swcode/protocol/openid-connect/token`;
    const urlObj = new URL(tokenUrl);
    const client = urlObj.protocol === 'https:' ? https : http;
    
    const postData = 'grant_type=client_credentials&client_id=urbo-integration&client_secret=test';
    
    const response = await new Promise((resolve, reject) => {
      const req = client.request({
        hostname: urlObj.hostname,
        port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
        path: urlObj.pathname + urlObj.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          if (res.statusCode === 200) {
            resolve(JSON.parse(data));
          } else {
            reject(new Error(`Failed to get token: ${res.statusCode} - ${data}`));
          }
        });
      });
      
      req.on('error', reject);
      req.write(postData);
      req.end();
    });
    
    return response.access_token;
  } catch (error) {
    console.error('❌ Failed to get authentication token:', error.message);
    console.error('Make sure Keycloak is running and accessible at', keycloakUrl);
    process.exit(1);
  }
}

// Create events
async function createEvents(authToken) {
  console.log('\n📅 Creating Hamburg events...');
  
  const events = [
    {
      title: 'Hamburg Hafengeburtstag',
      subTitle: 'Hamburg Port Anniversary Festival',
      description: 'Das größte Hafenfest der Welt mit über 1 Million Besuchern. Schiffe aus aller Welt, Live-Musik, kulinarische Spezialitäten und ein großes Feuerwerk.',
      location: {
        locationName: 'Hamburger Hafen',
        streetAddress: 'Landungsbrücken',
        postalCode: '20359',
        city: 'Hamburg',
        coordinates: {
          latitude: 53.5488,
          longitude: 9.9784
        }
      },
      sourceCategories: ['Festival', 'Kultur'],
      apiSource: 'hamburg-events',
      occurrences: [
        {
          externalId: 'hafengeburtstag-2025-1',
          status: 'SCHEDULED',
          startAt: '2025-05-09T10:00:00Z',
          endAt: '2025-05-11T23:00:00Z',
          source: 'hamburg-events'
        }
      ]
    },
    {
      title: 'Hamburg DOM',
      subTitle: 'Norddeutschlands größtes Volksfest',
      description: 'Dreimal im Jahr findet der Hamburger DOM statt - ein Volksfest mit Fahrgeschäften, Ständen und kulinarischen Köstlichkeiten.',
      location: {
        locationName: 'Heiligengeistfeld',
        streetAddress: 'Heiligengeistfeld',
        postalCode: '20359',
        city: 'Hamburg',
        coordinates: {
          latitude: 53.5547,
          longitude: 9.9784
        }
      },
      sourceCategories: ['Festival', 'Unterhaltung'],
      apiSource: 'hamburg-events',
      occurrences: [
        {
          externalId: 'dom-2025-spring',
          status: 'SCHEDULED',
          startAt: '2025-03-21T14:00:00Z',
          endAt: '2025-04-13T23:00:00Z',
          source: 'hamburg-events'
        }
      ]
    },
    {
      title: 'Elbphilharmonie Konzert',
      subTitle: 'Klassische Musik in der Elbphilharmonie',
      description: 'Genießen Sie ein Konzert in einem der schönsten Konzerthäuser der Welt.',
      location: {
        locationName: 'Elbphilharmonie',
        streetAddress: 'Platz der Deutschen Einheit 1',
        postalCode: '20457',
        city: 'Hamburg',
        coordinates: {
          latitude: 53.5414,
          longitude: 9.9842
        }
      },
      sourceCategories: ['Musik', 'Kultur'],
      apiSource: 'hamburg-events',
      occurrences: [
        {
          externalId: 'elbphilharmonie-2025-1',
          status: 'SCHEDULED',
          startAt: '2025-06-15T19:30:00Z',
          endAt: '2025-06-15T22:00:00Z',
          source: 'hamburg-events'
        }
      ]
    },
    {
      title: 'Hamburg Marathon',
      subTitle: 'Hamburg Marathon 2025',
      description: 'Laufen Sie durch die schönsten Ecken Hamburgs beim jährlichen Marathon.',
      location: {
        locationName: 'Rathausmarkt',
        streetAddress: 'Rathausmarkt',
        postalCode: '20095',
        city: 'Hamburg',
        coordinates: {
          latitude: 53.5506,
          longitude: 9.9934
        }
      },
      sourceCategories: ['Sport'],
      apiSource: 'hamburg-events',
      occurrences: [
        {
          externalId: 'marathon-2025',
          status: 'SCHEDULED',
          startAt: '2025-04-27T08:00:00Z',
          endAt: '2025-04-27T15:00:00Z',
          source: 'hamburg-events'
        }
      ]
    }
  ];

  let successCount = 0;
  for (const event of events) {
    try {
      await makeRequest(
        `${apiBaseUrl}/api/v1/integrations/events`,
        'POST',
        event,
        { 'Authorization': `Bearer ${authToken}` }
      );
      console.log(`  ✓ Created event: ${event.title}`);
      successCount++;
    } catch (error) {
      const errorMsg = error.message || (typeof error === 'string' ? error : JSON.stringify(error));
      if (errorMsg.includes('null') || errorMsg.includes('Cannot invoke')) {
        console.error(`  ✗ Failed to create event "${event.title}": Backend service not initialized`);
        console.error(`    This usually means the backend needs to be restarted or services aren't ready`);
      } else {
        console.error(`  ✗ Failed to create event "${event.title}":`, errorMsg);
      }
    }
  }
  
  console.log(`\n  Created ${successCount}/${events.length} events`);
  return successCount;
}

// Create news articles
async function createNews(authToken) {
  console.log('\n📰 Creating Hamburg news articles...');
  
  const newsArticles = [
    {
      externalId: 'hamburg-news-1',
      title: 'Neue Radwege in Hamburg eröffnet',
      subtitle: 'Stadt erweitert Fahrradinfrastruktur',
      date: new Date().toISOString(),
      modified: new Date().toISOString(),
      source: 'hamburg-news',
      content: 'Die Stadt Hamburg hat heute mehrere neue Radwege eröffnet, um die Fahrradinfrastruktur weiter zu verbessern. Die neuen Wege verbinden wichtige Stadtteile und machen das Radfahren sicherer und komfortabler.',
      link: 'https://www.hamburg.de/radwege',
      sourceCategories: ['Verkehr', 'Stadtentwicklung'],
      authors: ['Hamburg Pressestelle']
    },
    {
      externalId: 'hamburg-news-2',
      title: 'Klimaschutzprojekt in Hamburg gestartet',
      subtitle: 'Stadt setzt auf erneuerbare Energien',
      date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
      modified: new Date(Date.now() - 86400000).toISOString(),
      source: 'hamburg-news',
      content: 'Hamburg startet ein neues großes Klimaschutzprojekt. Die Stadt investiert in erneuerbare Energien und will bis 2030 klimaneutral werden. Verschiedene Maßnahmen wurden bereits umgesetzt.',
      link: 'https://www.hamburg.de/klimaschutz',
      sourceCategories: ['Umwelt', 'Politik'],
      authors: ['Hamburg Pressestelle']
    },
    {
      externalId: 'hamburg-news-3',
      title: 'Kulturzentrum eröffnet neue Ausstellung',
      subtitle: 'Moderne Kunst in der Speicherstadt',
      date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      modified: new Date(Date.now() - 172800000).toISOString(),
      source: 'hamburg-news',
      content: 'Das neue Kulturzentrum in der Speicherstadt eröffnet eine Ausstellung zeitgenössischer Kunst. Die Ausstellung zeigt Werke lokaler und internationaler Künstler.',
      link: 'https://www.hamburg.de/kultur',
      sourceCategories: ['Kultur'],
      authors: ['Hamburg Pressestelle']
    },
    {
      externalId: 'hamburg-news-4',
      title: 'Öffentlicher Nahverkehr wird ausgebaut',
      subtitle: 'Mehr U-Bahn- und Busverbindungen',
      date: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
      modified: new Date(Date.now() - 259200000).toISOString(),
      source: 'hamburg-news',
      content: 'Der öffentliche Nahverkehr in Hamburg wird weiter ausgebaut. Neue U-Bahn- und Busverbindungen sollen die Mobilität in der Stadt verbessern und den Autoverkehr reduzieren.',
      link: 'https://www.hamburg.de/nahverkehr',
      sourceCategories: ['Verkehr'],
      authors: ['Hamburg Pressestelle']
    }
  ];

  let successCount = 0;
  for (const article of newsArticles) {
    try {
      await makeRequest(
        `${apiBaseUrl}/api/v1/integrations/news`,
        'POST',
        article,
        { 'Authorization': `Bearer ${authToken}` }
      );
      console.log(`  ✓ Created news: ${article.title}`);
      successCount++;
    } catch (error) {
      const errorMsg = error.message || (typeof error === 'string' ? error : JSON.stringify(error));
      if (errorMsg.includes('null') || errorMsg.includes('Cannot invoke')) {
        console.error(`  ✗ Failed to create news "${article.title}": Backend service not initialized`);
      } else {
        console.error(`  ✗ Failed to create news "${article.title}":`, errorMsg);
      }
    }
  }
  
  console.log(`\n  Created ${successCount}/${newsArticles.length} news articles`);
  return successCount;
}

// Create parking areas
async function createParkingAreas(authToken) {
  console.log('\n🅿️  Creating Hamburg parking areas...');
  
  const parkingAreas = [
    {
      externalId: 'hamburg-parking-1',
      name: 'Parkhaus Hauptbahnhof',
      displayName: 'Parkhaus Hauptbahnhof',
      status: 'OPEN',
      parkingType: 'PARKING_HOUSE',
      location: {
        street: 'Hachmannplatz 16',
        postalCode: '20099',
        city: 'Hamburg',
        latitude: 53.5526,
        longitude: 9.9916
      },
      capacity: {
        total: 500,
        remaining: 250,
        modifiedAt: new Date().toISOString()
      },
      description: [
        { value: 'Parkhaus direkt am Hauptbahnhof', language: 'DE' },
        { value: 'Parking garage directly at the main station', language: 'EN' }
      ],
      priceDescription: [
        { value: 'Erste Stunde: 2,50€, jede weitere Stunde: 2,00€', language: 'DE' },
        { value: 'First hour: €2.50, each additional hour: €2.00', language: 'EN' }
      ],
      openingTimes: {
        'MONDAY': { from: '06:00', to: '23:00' },
        'TUESDAY': { from: '06:00', to: '23:00' },
        'WEDNESDAY': { from: '06:00', to: '23:00' },
        'THURSDAY': { from: '06:00', to: '23:00' },
        'FRIDAY': { from: '06:00', to: '23:00' },
        'SATURDAY': { from: '06:00', to: '23:00' },
        'SUNDAY': { from: '08:00', to: '22:00' }
      }
    },
    {
      externalId: 'hamburg-parking-2',
      name: 'Parkhaus Elbphilharmonie',
      displayName: 'Parkhaus Elbphilharmonie',
      status: 'OPEN',
      parkingType: 'PARKING_HOUSE',
      location: {
        street: 'Am Sandtorkai 1',
        postalCode: '20457',
        city: 'Hamburg',
        latitude: 53.5414,
        longitude: 9.9842
      },
      capacity: {
        total: 300,
        remaining: 180,
        modifiedAt: new Date().toISOString()
      },
      description: [
        { value: 'Parkhaus bei der Elbphilharmonie', language: 'DE' },
        { value: 'Parking garage at the Elbphilharmonie', language: 'EN' }
      ],
      priceDescription: [
        { value: 'Erste Stunde: 3,00€, jede weitere Stunde: 2,50€', language: 'DE' },
        { value: 'First hour: €3.00, each additional hour: €2.50', language: 'EN' }
      ],
      openingTimes: {
        'MONDAY': { from: '00:00', to: '23:59' },
        'TUESDAY': { from: '00:00', to: '23:59' },
        'WEDNESDAY': { from: '00:00', to: '23:59' },
        'THURSDAY': { from: '00:00', to: '23:59' },
        'FRIDAY': { from: '00:00', to: '23:59' },
        'SATURDAY': { from: '00:00', to: '23:59' },
        'SUNDAY': { from: '00:00', to: '23:59' }
      }
    },
    {
      externalId: 'hamburg-parking-3',
      name: 'Parkplatz Rathausmarkt',
      displayName: 'Parkplatz Rathausmarkt',
      status: 'OPEN',
      parkingType: 'PARKING_SPOT',
      location: {
        street: 'Rathausmarkt',
        postalCode: '20095',
        city: 'Hamburg',
        latitude: 53.5506,
        longitude: 9.9934
      },
      capacity: {
        total: 150,
        remaining: 45,
        modifiedAt: new Date().toISOString()
      },
      description: [
        { value: 'Parkplatz am Rathausmarkt', language: 'DE' },
        { value: 'Parking lot at Rathausmarkt', language: 'EN' }
      ],
      priceDescription: [
        { value: 'Stundenweise: 1,50€ pro Stunde', language: 'DE' },
        { value: 'Hourly: €1.50 per hour', language: 'EN' }
      ],
      openingTimes: {
        'MONDAY': { from: '07:00', to: '20:00' },
        'TUESDAY': { from: '07:00', to: '20:00' },
        'WEDNESDAY': { from: '07:00', to: '20:00' },
        'THURSDAY': { from: '07:00', to: '20:00' },
        'FRIDAY': { from: '07:00', to: '20:00' },
        'SATURDAY': { from: '08:00', to: '18:00' },
        'SUNDAY': { from: '09:00', to: '18:00' }
      }
    }
  ];

  let successCount = 0;
  for (const parking of parkingAreas) {
    try {
      await makeRequest(
        `${apiBaseUrl}/api/v1/integrations/parking-areas`,
        'POST',
        parking,
        { 'Authorization': `Bearer ${authToken}` }
      );
      console.log(`  ✓ Created parking: ${parking.name}`);
      successCount++;
    } catch (error) {
      const errorMsg = error.message || (typeof error === 'string' ? error : JSON.stringify(error));
      if (errorMsg.includes('null') || errorMsg.includes('Cannot invoke')) {
        console.error(`  ✗ Failed to create parking "${parking.name}": Backend service not initialized`);
      } else if (errorMsg.includes('Failed to read request') || errorMsg.includes('Bad Request')) {
        console.error(`  ✗ Failed to create parking "${parking.name}": Invalid data format - ${errorMsg}`);
      } else {
        console.error(`  ✗ Failed to create parking "${parking.name}":`, errorMsg);
      }
    }
  }
  
  console.log(`\n  Created ${successCount}/${parkingAreas.length} parking areas`);
  return successCount;
}

// Create POIs
async function createPOIs(authToken) {
  console.log('\n📍 Creating Hamburg POIs...');
  
  const pois = [
    {
      externalId: 'hamburg-poi-1',
      name: 'Rathaus Hamburg',
      description: 'Das Hamburger Rathaus ist Sitz des Senats und der Bürgerschaft. Es wurde zwischen 1886 und 1897 erbaut.',
      address: {
        street: 'Rathausmarkt 1',
        postalCode: '20095',
        city: 'Hamburg'
      },
      contactPoint: {
        telephone: '+49 40 428310',
        email: 'info@hamburg.de',
        contactPerson: null
      },
      coordinates: {
        latitude: 53.5506,
        longitude: 9.9934
      },
      apiSource: 'hamburg-pois',
      sourceCategories: ['Sehenswürdigkeit', 'Politik'],
      url: 'https://www.hamburg.de/rathaus',
      visible: true
    },
    {
      externalId: 'hamburg-poi-2',
      name: 'Elbphilharmonie',
      description: 'Das Konzerthaus Elbphilharmonie ist eines der architektonisch beeindruckendsten Gebäude Hamburgs. Eröffnet 2017.',
      address: {
        street: 'Platz der Deutschen Einheit 1',
        postalCode: '20457',
        city: 'Hamburg'
      },
      contactPoint: {
        telephone: '+49 40 35766666',
        email: 'info@elbphilharmonie.de',
        contactPerson: null
      },
      coordinates: {
        latitude: 53.5414,
        longitude: 9.9842
      },
      apiSource: 'hamburg-pois',
      sourceCategories: ['Kultur', 'Musik'],
      url: 'https://www.elbphilharmonie.de',
      visible: true
    },
    {
      externalId: 'hamburg-poi-3',
      name: 'Speicherstadt',
      description: 'Die Speicherstadt ist das größte zusammenhängende Speicherhausensemble der Welt und UNESCO-Weltkulturerbe.',
      address: {
        street: 'Speicherstadt',
        postalCode: '20457',
        city: 'Hamburg'
      },
      contactPoint: {
        telephone: null,
        email: null,
        contactPerson: null
      },
      coordinates: {
        latitude: 53.5450,
        longitude: 9.9910
      },
      apiSource: 'hamburg-pois',
      sourceCategories: ['Sehenswürdigkeit', 'Kultur'],
      url: 'https://www.hamburg.de/speicherstadt',
      visible: true
    },
    {
      externalId: 'hamburg-poi-4',
      name: 'Planten un Blomen',
      description: 'Großer Park im Zentrum Hamburgs mit botanischem Garten, Tropenhaus und Wasserlichtkonzerten im Sommer.',
      address: {
        street: 'Marseiller Straße',
        postalCode: '20355',
        city: 'Hamburg'
      },
      contactPoint: {
        telephone: '+49 40 4281310',
        email: null,
        contactPerson: null
      },
      coordinates: {
        latitude: 53.5606,
        longitude: 9.9784
      },
      apiSource: 'hamburg-pois',
      sourceCategories: ['Park', 'Natur'],
      url: 'https://www.hamburg.de/planten-un-blomen',
      visible: true
    }
  ];

  let successCount = 0;
  for (const poi of pois) {
    try {
      await makeRequest(
        `${apiBaseUrl}/api/v1/integrations/pois`,
        'POST',
        poi,
        { 'Authorization': `Bearer ${authToken}` }
      );
      console.log(`  ✓ Created POI: ${poi.name}`);
      successCount++;
    } catch (error) {
      const errorMsg = error.message || (typeof error === 'string' ? error : JSON.stringify(error));
      if (errorMsg.includes('null') || errorMsg.includes('Cannot invoke')) {
        console.error(`  ✗ Failed to create POI "${poi.name}": Backend service not initialized`);
      } else {
        console.error(`  ✗ Failed to create POI "${poi.name}":`, errorMsg);
      }
    }
  }
  
  console.log(`\n  Created ${successCount}/${pois.length} POIs`);
  return successCount;
}

// Create citizen services
async function createCitizenServices(authToken) {
  console.log('\n🏛️  Creating Hamburg citizen services...');
  
  const services = [
    {
      externalId: 'hamburg-service-1',
      title: 'Anmeldung / Ummeldung',
      description: 'Melden Sie sich in Hamburg an oder um. Sie benötigen einen Termin beim Bürgeramt.',
      url: 'https://www.hamburg.de/anmeldung',
      visible: true,
      favorite: false
    },
    {
      externalId: 'hamburg-service-2',
      title: 'Führerschein beantragen',
      description: 'Beantragen Sie einen neuen Führerschein oder verlängern Sie Ihren bestehenden Führerschein.',
      url: 'https://www.hamburg.de/fuehrerschein',
      visible: true,
      favorite: false
    },
    {
      externalId: 'hamburg-service-3',
      title: 'Personalausweis beantragen',
      description: 'Beantragen Sie einen neuen Personalausweis oder verlängern Sie Ihren bestehenden Personalausweis.',
      url: 'https://www.hamburg.de/personalausweis',
      visible: true,
      favorite: false
    },
    {
      externalId: 'hamburg-service-4',
      title: 'Wohnungsgeberbestätigung',
      description: 'Laden Sie die Wohnungsgeberbestätigung herunter, die Sie für die Anmeldung benötigen.',
      url: 'https://www.hamburg.de/wohnungsgeberbestaetigung',
      visible: true,
      favorite: false
    },
    {
      externalId: 'hamburg-service-5',
      title: 'Geburtsurkunde beantragen',
      description: 'Beantragen Sie eine Geburtsurkunde für sich oder Ihre Kinder.',
      url: 'https://www.hamburg.de/geburtsurkunde',
      visible: true,
      favorite: false
    }
  ];

  let successCount = 0;
  for (const service of services) {
    try {
      await makeRequest(
        `${apiBaseUrl}/api/v1/integrations/citizen-services`,
        'POST',
        service,
        { 'Authorization': `Bearer ${authToken}` }
      );
      console.log(`  ✓ Created service: ${service.title}`);
      successCount++;
    } catch (error) {
      const errorMsg = error.message || (typeof error === 'string' ? error : JSON.stringify(error));
      if (errorMsg.includes('null') || errorMsg.includes('Cannot invoke')) {
        console.error(`  ✗ Failed to create service "${service.title}": Backend service not initialized`);
      } else {
        console.error(`  ✗ Failed to create service "${service.title}":`, errorMsg);
      }
    }
  }
  
  console.log(`\n  Created ${successCount}/${services.length} citizen services`);
  return successCount;
}

// Wait for a specified number of milliseconds
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Check backend health
async function checkBackendHealth() {
  console.log('🏥 Checking backend health...');
  const maxRetries = 10;
  const retryDelay = 3000; // 3 seconds
  
  // Try both health endpoint paths (actuator/health and /health)
  const healthPaths = ['/health', '/actuator/health'];
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    for (const healthPath of healthPaths) {
      try {
        const response = await makeRequest(`${apiBaseUrl}${healthPath}`, 'GET');
        if (response.statusCode === 200) {
          console.log('✓ Backend is healthy\n');
          return true;
        }
      } catch (error) {
        // Try next path or retry
        continue;
      }
    }
    
    if (attempt < maxRetries) {
      console.log(`  Attempt ${attempt}/${maxRetries}: Backend not ready yet, waiting ${retryDelay/1000}s...`);
      await wait(retryDelay);
    } else {
      console.warn('⚠️  Backend health check failed after', maxRetries, 'attempts');
      console.warn('   The script will continue, but backend may not be fully initialized.\n');
      return false;
    }
  }
  return false;
}

// Test if integration endpoints are ready by checking if services are initialized
async function testIntegrationEndpoint(authToken) {
  try {
    // Try a simple request to see if services are initialized
    // We'll use a minimal request that should fail gracefully if services aren't ready
    await makeRequest(
      `${apiBaseUrl}/api/v1/integrations/news`,
      'POST',
      {
        externalId: 'test-connection-check',
        title: 'Test',
        date: new Date().toISOString(),
        source: 'test',
        content: 'test'
      },
      { 'Authorization': `Bearer ${authToken}` }
    );
    return true;
  } catch (error) {
    const errorMsg = error.message || (typeof error === 'string' ? error : JSON.stringify(error));
    // If we get a null service error, services aren't ready
    if (errorMsg.includes('null') || errorMsg.includes('Cannot invoke')) {
      return false;
    }
    // Other errors (like validation) mean services ARE ready, just the test data was invalid
    return true;
  }
}

// Wait for backend services to be ready
async function waitForServicesReady(authToken) {
  console.log('⏳ Waiting for backend services to be ready...');
  const maxRetries = 20;
  const retryDelay = 2000; // 2 seconds
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const isReady = await testIntegrationEndpoint(authToken);
    if (isReady) {
      console.log('✓ Backend services are ready\n');
      return true;
    }
    
    if (attempt < maxRetries) {
      console.log(`  Attempt ${attempt}/${maxRetries}: Services not initialized yet, waiting ${retryDelay/1000}s...`);
      await wait(retryDelay);
    }
  }
  
  console.warn('⚠️  Backend services may not be fully initialized after', maxRetries, 'attempts.');
  console.warn('   The script will continue, but requests may fail.\n');
  return false;
}

// Main function
async function main() {
  console.log('🚀 Starting Hamburg data population...');
  console.log(`API URL: ${apiBaseUrl}`);
  console.log(`Keycloak URL: ${keycloakUrl}\n`);
  
  try {
    // Check backend health
    await checkBackendHealth();
    
    // Get authentication token
    const authToken = await getToken();
    console.log('✓ Authentication successful\n');
    
    // Wait for services to be ready
    await waitForServicesReady(authToken);
    
    // Create data
    const eventsCount = await createEvents(authToken);
    const newsCount = await createNews(authToken);
    const parkingCount = await createParkingAreas(authToken);
    const poisCount = await createPOIs(authToken);
    const servicesCount = await createCitizenServices(authToken);
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 Summary:');
    console.log(`  Events: ${eventsCount}`);
    console.log(`  News: ${newsCount}`);
    console.log(`  Parking Areas: ${parkingCount}`);
    console.log(`  POIs: ${poisCount}`);
    console.log(`  Citizen Services: ${servicesCount}`);
    console.log('='.repeat(50));
    
    const total = eventsCount + newsCount + parkingCount + poisCount + servicesCount;
    if (total === 0) {
      console.log('\n⚠️  WARNING: No data was created!');
      console.log('   This usually means the backend services are not properly initialized.');
      console.log('   Please check:');
      console.log('   1. Backend is fully started (wait a few seconds after startup)');
      console.log('   2. All required services are running (PostgreSQL, Keycloak, etc.)');
      console.log('   3. Backend logs for any initialization errors');
      console.log('   4. Try restarting the backend application');
    } else {
      console.log('\n✅ Hamburg data population completed!');
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

// Run the script
main();
