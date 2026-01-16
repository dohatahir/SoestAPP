# Orion Context Broker Troubleshooting Guide

## 🔴 Problem: Orion is Not Working

### Symptoms:
- Orion container shows "Restarting" status
- Kong returns "name resolution failed" error
- Backend cannot fetch data from Orion
- Node-RED cannot send data to Orion

---

## 🔍 Quick Diagnosis

Run this command to check status:
```powershell
docker ps --filter "name=orion"
```

**If you see "Restarting" or "Exited"**, Orion is not working.

---

## ✅ Solution 1: Restart Orion Container

```powershell
# Stop and remove Orion
docker stop urbo-backend-orion
docker rm urbo-backend-orion

# Restart using docker-compose
cd urbo-cms/backend/docker
docker-compose up -d orion

# Wait 30 seconds, then check
docker ps --filter "name=orion"
```

---

## ✅ Solution 2: Fix Docker Network Issue

**Problem:** Kong can't resolve "orion" hostname.

**Check if containers are on same network:**
```powershell
# Check Orion network
docker inspect urbo-backend-orion --format='{{range $k, $v := .NetworkSettings.Networks}}{{$k}}{{end}}'

# Check Kong network  
docker inspect urbo-backend-kong --format='{{range $k, $v := .NetworkSettings.Networks}}{{$k}}{{end}}'
```

**If they're on different networks, fix it:**
```powershell
cd urbo-cms/backend/docker

# Stop all services
docker-compose down

# Start all services (this recreates network)
docker-compose up -d
```

---

## ✅ Solution 3: Use Direct Orion Connection (Bypass Kong)

If Kong is the problem, you can configure backend to use Orion directly:

**File:** `urbo-cms/backend/urbo-core/src/main/resources/application-local.properties`

**Change from:**
```properties
orion.api.event.url=http://localhost:8000/orion/v2/entities?options=keyValues
```

**To:**
```properties
orion.api.event.url=http://localhost:1026/v2/entities?options=keyValues
```

**Update all Orion URLs:**
```properties
# Direct Orion (port 1026) instead of Kong (port 8000)
orion.api.event.url=http://localhost:1026/v2/entities?options=keyValues
orion.api.citizen-service.url=http://localhost:1026/v2/entities?options=keyValues
orion.api.news.url=http://localhost:1026/v2/entities?options=keyValues
orion.api.waste-collection.url=http://localhost:1026/v2/entities?options=keyValues
orion.api.url=http://localhost:1026/v2/entities?options=keyValues
```

**Note:** Direct connection bypasses authentication. For production, fix Kong instead.

---

## ✅ Solution 4: Check MongoDB Connection

Orion depends on MongoDB. If MongoDB is down, Orion will crash.

```powershell
# Check MongoDB
docker ps --filter "name=mongo"

# Test MongoDB connection
docker exec urbo-backend-mongodb mongosh --eval "db.adminCommand('ping')"
```

**If MongoDB is down:**
```powershell
cd urbo-cms/backend/docker
docker-compose up -d mongo

# Wait for MongoDB to be healthy
docker ps --filter "name=mongo"  # Should show "healthy"
```

---

## ✅ Solution 5: Check Orion Logs

```powershell
# View recent logs
docker logs urbo-backend-orion --tail 50

# Follow logs in real-time
docker logs -f urbo-backend-orion
```

**Common errors:**
- **"Connection refused"** → MongoDB not running
- **"name resolution failed"** → Network issue
- **"Port already in use"** → Another service using port 1026

---

## ✅ Solution 6: Recreate All Services

If nothing works, recreate everything:

```powershell
cd urbo-cms/backend/docker

# Stop and remove all containers
docker-compose down

# Remove volumes (WARNING: This deletes data!)
# docker-compose down -v

# Start everything fresh
docker-compose up -d

# Check status
docker-compose ps
```

---

## 🧪 Testing Orion

### Test 1: Direct Orion Connection
```powershell
# Test Orion version endpoint
curl http://localhost:1026/version

# Should return JSON with version info
```

### Test 2: Via Kong
```powershell
# Test via Kong gateway
curl http://localhost:8000/orion/v2/version

# Should return JSON (or error if Kong can't reach Orion)
```

### Test 3: List Entities
```powershell
# Get all entities
curl http://localhost:1026/v2/entities?options=keyValues

# Should return array of entities (empty [] if no data)
```

---

## 🔧 Configuration Reference

### Current Setup:
- **Orion Direct:** `http://localhost:1026`
- **Orion via Kong:** `http://localhost:8000/orion`
- **MongoDB:** `mongodb://mongo:27017` (internal Docker network)

### Backend Configuration:
**File:** `urbo-cms/backend/urbo-core/src/main/resources/application-local.properties`

```properties
# Using Kong (default)
orion.api.event.url=http://localhost:8000/orion/v2/entities?options=keyValues

# OR using direct Orion (if Kong not working)
orion.api.event.url=http://localhost:1026/v2/entities?options=keyValues
```

### Node-RED Configuration:
**Environment Variable:**
```bash
SC_ORION_SERVER=http://localhost:8000/orion
# OR
SC_ORION_SERVER=http://localhost:1026
```

---

## 🚨 Common Issues & Fixes

### Issue 1: "name resolution failed"
**Cause:** Kong can't resolve "orion" hostname  
**Fix:** Ensure all containers are on same Docker network

### Issue 2: Orion keeps restarting
**Cause:** MongoDB connection failed  
**Fix:** Start MongoDB first, wait for it to be healthy

### Issue 3: Port 1026 already in use
**Cause:** Another service using the port  
**Fix:** 
```powershell
# Find what's using port 1026
netstat -ano | findstr :1026

# Stop that service or change Orion port in docker-compose.yml
```

### Issue 4: Backend can't fetch from Orion
**Cause:** Wrong URL in configuration  
**Fix:** Update `application-local.properties` with correct Orion URL

---

## 📋 Quick Fix Checklist

- [ ] Check Orion container status: `docker ps --filter "name=orion"`
- [ ] Check MongoDB is running: `docker ps --filter "name=mongo"`
- [ ] Check Kong is running: `docker ps --filter "name=kong"`
- [ ] Test direct Orion: `curl http://localhost:1026/version`
- [ ] Test via Kong: `curl http://localhost:8000/orion/v2/version`
- [ ] Check Orion logs: `docker logs urbo-backend-orion`
- [ ] Verify network: Containers on same network
- [ ] Update backend config if needed
- [ ] Restart backend after config changes

---

## 🆘 Still Not Working?

1. **Check all container logs:**
   ```powershell
   docker logs urbo-backend-orion
   docker logs urbo-backend-kong
   docker logs urbo-backend-mongodb
   ```

2. **Verify Docker network:**
   ```powershell
   docker network inspect urbo-backend-network
   ```

3. **Try direct MongoDB connection from Orion:**
   ```powershell
   docker exec urbo-backend-orion ping mongo
   ```

4. **Restart Docker Desktop** (if on Windows/Mac)

5. **Check firewall** isn't blocking ports 1026 or 8000

---

## 💡 Recommended Fix Order

1. **First:** Restart Orion container
2. **Second:** Check MongoDB is healthy
3. **Third:** Verify Docker network
4. **Fourth:** Use direct Orion connection (bypass Kong)
5. **Last:** Recreate all services

---

## 📞 Need More Help?

Check these files:
- `urbo-cms/backend/docker/docker-compose.yml` - Container configuration
- `urbo-cms/backend/docker/kong.yml` - Kong routing configuration
- `urbo-cms/backend/urbo-core/src/main/resources/application-local.properties` - Backend config
