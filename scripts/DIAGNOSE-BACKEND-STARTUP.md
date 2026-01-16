# Backend Startup Diagnosis Guide

## Common Reasons Backend Stays at 99% EXECUTING

### 1. **S3Service @PostConstruct Blocking** ⚠️ MOST LIKELY
**Location**: `urbo-s3/src/main/kotlin/io/swcode/urbo/cms/s3/S3Service.kt`

**Problem**: The `@PostConstruct initialize()` method tries to:
- Create S3 bucket in LocalStack
- Configure CORS settings

**If LocalStack isn't ready**, this can block startup.

**Solution**:
```powershell
# Check if LocalStack is running
docker ps | findstr localstack

# If not running, start it:
cd urbo-cms\backend\docker
docker-compose up -d localstack

# Wait for it to be healthy
docker ps
```

### 2. **Database Migrations (Flyway)**
**Location**: Runs automatically on startup

**Problem**: If there are many migrations or database is slow, this can take time.

**Check**:
```powershell
# Check PostgreSQL is ready
docker ps | findstr postgres

# Check database connection
psql -h localhost -U postgres -d urbo -c "SELECT 1;"
```

### 3. **Keycloak Not Ready**
**Problem**: While JWT decoder is lazy-loaded, some services might try to connect.

**Check**:
```powershell
# Check Keycloak is running
docker ps | findstr keycloak

# Check Keycloak health
curl http://localhost:8090/realms/swcode
```

### 4. **Meilisearch Connection**
**Problem**: Meilisearch setup runs after ApplicationReadyEvent, but connection test might happen earlier.

**Check**:
```powershell
# Check Meilisearch is running
docker ps | findstr meilisearch

# Check Meilisearch health
curl http://localhost:7700/health
```

## Quick Diagnostic Steps

### Step 1: Check All Docker Services
Run the diagnostic script:
```powershell
node scripts/check-backend-dependencies.js
```

This will check all required services and tell you which ones are missing.

### Step 2: Check Backend Logs
Look for these patterns in backend logs:

**If you see**:
- `Failed to connect to LocalStack` → LocalStack not ready
- `Connection refused` → Service not running
- `Timeout` → Service not responding
- `Flyway migration` → Still running migrations
- `S3Service` → S3 initialization in progress

### Step 3: Verify Services Are Healthy
```powershell
# Check all Docker services
cd urbo-cms\backend\docker
docker-compose ps

# All services should show "healthy" or "running"
```

### Step 4: Check Backend Health Endpoint
```powershell
# This should return 200 if backend is ready
curl http://localhost:8080/actuator/health
```

## Most Common Fix

**If backend is stuck at 99%**, it's usually because:

1. **LocalStack (S3) isn't ready** - Wait 30-60 seconds after starting Docker services
2. **Database migrations are still running** - Check backend logs for Flyway messages
3. **A service dependency failed** - Check backend logs for errors

**Solution**:
```powershell
# 1. Make sure all Docker services are running
cd urbo-cms\backend\docker
docker-compose up -d

# 2. Wait 1-2 minutes for services to be ready
# (Especially Keycloak and LocalStack)

# 3. Check services are healthy
docker-compose ps

# 4. Restart backend if needed
# Stop current backend (Ctrl+C)
# Then restart:
cd urbo-cms\backend
.\gradlew.bat :urbo-app:bootRun
```

## Expected Startup Time

- **First startup**: 2-5 minutes (database migrations, index creation)
- **Subsequent startups**: 30-60 seconds
- **If taking longer**: Check logs for blocking operations

## Backend Logs to Watch For

Look for these messages indicating successful startup:
- `Started UrboCmsApplication` ← **This means backend is ready!**
- `Flyway migration completed`
- `S3Service initialized`
- `MeiliSearchSetup completed`

If you see errors before these messages, that's what's blocking startup.
