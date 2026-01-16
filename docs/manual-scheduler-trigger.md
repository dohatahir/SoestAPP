# Manual Scheduler Trigger Guide

## Overview

A REST endpoint has been created to manually trigger the Events Scheduler for testing and debugging purposes.

## Endpoint

**POST** `/v1/admin/schedulers/events/trigger`

**Base URL:** `http://localhost:8080`

## Usage

### Using curl:

```bash
curl -X POST http://localhost:8080/v1/admin/schedulers/events/trigger
```

### Using PowerShell:

```powershell
Invoke-WebRequest -Uri "http://localhost:8080/v1/admin/schedulers/events/trigger" -Method POST
```

### Using Postman/Insomnia:

1. Method: `POST`
2. URL: `http://localhost:8080/v1/admin/schedulers/events/trigger`
3. Send request

## What It Does

1. Manually calls `EventsScheduler.getAndCreateEvents()`
2. Fetches events from Orion (using service path `/events`)
3. Saves events to PostgreSQL database
4. Logs all operations to `debug.log`

## Response

**Success (200 OK):**
```json
{
  "status": "success",
  "message": "Events scheduler triggered successfully"
}
```

**Error (500 Internal Server Error):**
```json
{
  "status": "error",
  "message": "Error message here"
}
```

## Debug Logs

After triggering, check `d:\work\neeeeew\soest-city-app\.cursor\debug.log` for:
- `manual_trigger` - Request received
- `scheduler_method` - Scheduler method called
- `event_client_fetch` - Fetching from Orion
- `event_api_call` - API call details
- `event_api_response` - Response from Orion
- `scheduler_events_fetched` - Events fetched count
- `manual_trigger_success` - Completion

## Next Steps After Triggering

1. **Check Database:**
   ```bash
   docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM event;"
   ```

2. **Reindex MeiliSearch** (if needed):
   - Use the SearchReindexService to index events to MeiliSearch
   - Or wait for automatic indexing (if configured)

3. **Check Mobile App:**
   - Events should appear in the mobile app after MeiliSearch is indexed

## Notes

- The endpoint bypasses the 30-minute scheduler interval
- It still respects the `@SchedulerLock` annotation (prevents concurrent execution)
- All instrumentation logs are written to `debug.log`
- No authentication required (for local development)
