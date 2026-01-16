# Fix: Orion Restart Loop

## 🔴 Problem

Orion is stuck restarting with error:
```
PID-file '/tmp/contextBroker.pid' found. A broker seems to be running already
```

This causes:
- `ECONNREFUSED` errors in Node-RED
- Orion not accessible
- Flows failing

---

## ✅ Fix: Restart Orion Container

### Step 1: Stop and Remove Container

```powershell
docker stop urbo-backend-orion
docker rm urbo-backend-orion
```

### Step 2: Start Fresh

```powershell
cd urbo-cms/backend/docker
docker-compose up -d orion
```

### Step 3: Wait and Check

```powershell
# Wait 30 seconds
Start-Sleep -Seconds 30

# Check status
docker ps --filter "name=orion"
```

**Should show:** `Up (healthy)` instead of `Restarting`

---

## 🧪 Verify Orion is Working

### Test from Host:

```powershell
Invoke-WebRequest -Uri "http://localhost:1026/version" -UseBasicParsing
```

**Should return:** JSON with version info

### Test from Node-RED Container:

```powershell
docker exec urbo-backend-node-red curl http://host.docker.internal:1026/version
```

**Should return:** JSON (not error)

---

## ✅ Also Fix Node-RED Environment Variables

While Orion is restarting, make sure Node-RED has correct URLs:

### In Node-RED:

1. **Menu (☰)** → **Settings** → **Environment Variables**
2. **Check `SC_ORION_SERVER`:**
   ```
   http://host.docker.internal:1026
   ```
   - Must be `http://` (NOT `https://`)
   - Must use `host.docker.internal` (NOT `localhost`)

3. **Check `ORION_AUTH_URL`:**
   ```
   http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
   ```
   - Must be `http://` (NOT `https://`)
   - Must use `swcode` realm (NOT `orion`)

4. **Click "Update"**
5. **Wait for restart**
6. **Click "Deploy"**

---

## 🔍 Why This Happens

Orion creates a PID file (`/tmp/contextBroker.pid`) when it starts. If the container crashes or is stopped incorrectly, the PID file remains, and Orion thinks another instance is running.

**Solution:** Remove the container and start fresh.

---

## 📋 Complete Fix Checklist

- [ ] Stop Orion: `docker stop urbo-backend-orion`
- [ ] Remove Orion: `docker rm urbo-backend-orion`
- [ ] Start fresh: `docker-compose up -d orion`
- [ ] Wait 30 seconds
- [ ] Check status: `docker ps --filter "name=orion"`
- [ ] Verify `SC_ORION_SERVER` is `http://host.docker.internal:1026`
- [ ] Verify `ORION_AUTH_URL` is `http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token`
- [ ] Test Orion: `curl http://localhost:1026/version`
- [ ] Test Node-RED flows

---

## ✅ After Fixing

You should see:
- ✅ Orion status: `Up (healthy)`
- ✅ No `ECONNREFUSED` errors
- ✅ No `EPROTO` errors
- ✅ Successful connections to Orion
- ✅ Flows working properly

---

## 💡 Quick Fix Command

```powershell
docker stop urbo-backend-orion; docker rm urbo-backend-orion; cd urbo-cms/backend/docker; docker-compose up -d orion
```

Then wait 30 seconds and test!
