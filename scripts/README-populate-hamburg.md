# Populate Hamburg Data Script

This script populates the database with sample Hamburg city data including events, news, parking areas, POIs, and citizen services.

## Prerequisites

1. **Backend services must be running:**
   - Backend API (default: http://localhost:8080)
   - Keycloak (default: http://localhost:8090)
   - PostgreSQL database

2. **Node.js** must be installed (any recent version)

## Usage

### Basic Usage

```bash
node scripts/populate-hamburg-data.js
```

### With Custom URLs

```bash
node scripts/populate-hamburg-data.js --api-url http://localhost:8080 --keycloak-url http://localhost:8090
```

### With Pre-obtained Token

If you already have an authentication token:

```bash
node scripts/populate-hamburg-data.js --token "your-token-here"
```

## What Data is Created

The script creates the following sample data for Hamburg:

### Events (4 events)
- Hamburg Hafengeburtstag (Port Anniversary Festival)
- Hamburg DOM (Volksfest)
- Elbphilharmonie Konzert (Concert)
- Hamburg Marathon

### News Articles (4 articles)
- New bike paths in Hamburg
- Climate protection project
- Cultural center exhibition
- Public transport expansion

### Parking Areas (3 parking areas)
- Parkhaus Hauptbahnhof (Main Station Parking)
- Parkhaus Elbphilharmonie (Elbphilharmonie Parking)
- Parkplatz Rathausmarkt (City Hall Square Parking)

### POIs (4 Points of Interest)
- Rathaus Hamburg (City Hall)
- Elbphilharmonie (Concert Hall)
- Speicherstadt (Warehouse District)
- Planten un Blomen (Park)

### Citizen Services (5 services)
- Anmeldung / Ummeldung (Registration)
- Führerschein beantragen (Driver's License)
- Personalausweis beantragen (ID Card)
- Wohnungsgeberbestätigung (Landlord Confirmation)
- Geburtsurkunde beantragen (Birth Certificate)

## Authentication

The script automatically authenticates using Keycloak service account credentials:
- **Client ID**: `urbo-integration`
- **Client Secret**: `test`

If authentication fails, make sure:
1. Keycloak is running and accessible
2. The `urbo-integration` client exists in Keycloak
3. The client has the `PUSH_INTEGRATION` role

## Troubleshooting

### Authentication Errors

If you get authentication errors:
1. Check that Keycloak is running: `docker ps | grep keycloak`
2. Verify the token endpoint is accessible: `curl http://localhost:8090/realms/swcode/protocol/openid-connect/token`
3. Check Keycloak logs for errors

### API Connection Errors

If you get connection errors:
1. Verify the backend is running: `curl http://localhost:8080/actuator/health`
2. Check the API URL is correct
3. Ensure the backend has the push integration endpoints enabled

### Data Already Exists

If you run the script multiple times, it will create duplicate data. The script doesn't check for existing data. To avoid duplicates:
1. Clear the database, or
2. Modify the script to use different external IDs

## Notes

- The script creates sample data with realistic Hamburg locations and information
- All coordinates are for Hamburg city center and surrounding areas
- Dates are set to future dates (2025) for events
- The script will continue even if some items fail to create
