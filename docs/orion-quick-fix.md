# Quick Fix: Orion Not Working

## 🔴 Current Problem
Orion container keeps restarting and won't start properly.

## ✅ Quick Solution: Use Direct Database Connection (Bypass Orion)

Since Orion is having issues, you can **add data directly to the database** without using Orion:

### Option 1: Use Backend API (Recommended)

The backend has API endpoints that bypass Orion:

```bash
# Add Events
POST http://localhost:8080/v1/events/push-integration

# Add News  
POST http://localhost:8080/v1/news

# Add POIs
POST http://localhost:8080/v1/pois/push-integration

# Add Citizen Services
POST http://localhost:8080/v1/citizenServices
```

### Option 2: Direct Database Insert

```sql
-- Connect to database
docker exec -it urbo-backend-postgres psql -U postgres -d urbo

-- Insert event
INSERT INTO event (id, title, description, created_at, updated_at)
VALUES (gen_random_uuid(), 'Your Event', 'Description', now(), now());
```

### Option 3: Disable Schedulers (Temporary)

Since schedulers try to fetch from Orion, disable them temporarily:

**File:** `urbo-cms/backend/urbo-core/src/main/resources/application-local.properties`

```properties
# Disable all schedulers (they need Orion)
urbo.scheduler.event.enabled=false
urbo.scheduler.news.enabled=false
urbo.scheduler.poi.enabled=false
urbo.scheduler.parking.enabled=false
urbo.scheduler.waste-collection.enabled=false
urbo.scheduler.citizen-service.enabled=false
```

Then add data manually via API or database.

---

## 🔧 Fix Orion Later

When you have time, fix Orion:

1. **Check MongoDB connection:**
   ```powershell
   docker exec urbo-backend-mongodb mongosh --eval "db.adminCommand('ping')"
   ```

2. **Recreate Orion:**
   ```powershell
   cd urbo-cms/backend/docker
   docker-compose stop orion
   docker-compose rm -f orion
   docker-compose up -d orion
   ```

3. **Wait 30 seconds and test:**
   ```powershell
   curl http://localhost:1026/version
   ```

---

## 💡 For Now: Add Data Without Orion

You can add your village data **right now** without fixing Orion:

1. **Use the API endpoints** (see Option 1 above)
2. **Or use direct SQL** (see Option 2 above)
3. **Or create a script** like `scripts/populate-hamburg-data.js` but call the API directly

The data will go directly into PostgreSQL, bypassing Orion completely!
