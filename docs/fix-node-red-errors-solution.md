# Fix Node-RED Errors - Solutions

## 🔴 Errors Found

### Error 1: "POST Bearer token" - ECONNREFUSED
**Problem:** Node-RED cannot connect to Keycloak from inside Docker container

### Error 2: "Read pls.xml" - File Not Found  
**Problem:** Parking flow tries to read `pls.xml` file that doesn't exist yet

---

## ✅ Fix Error 1: Keycloak Connection

### The Problem
Node-RED is running in Docker and trying to connect to `localhost:8090`, but from inside the container, `localhost` refers to the container itself, not your host machine.

### Solution: Update Environment Variable

**In Node-RED Environment Variables:**

Change `ORION_AUTH_URL` from:
```
http://localhost:8090/realms/orion/protocol/openid-connect/token
```

To (use host.docker.internal on Windows/Mac):
```
http://host.docker.internal:8090/realms/orion/protocol/openid-connect/token
```

**OR** if Node-RED is on same Docker network as Keycloak:
```
http://urbo-backend-keycloak:8080/realms/orion/protocol/openid-connect/token
```

### Step-by-Step Fix:

1. **Open Node-RED:** http://127.0.0.1:1880
2. **Menu (☰)** → **Settings** → **Environment Variables**
3. **Find `ORION_AUTH_URL`**
4. **Change value to:**
   ```
   http://host.docker.internal:8090/realms/orion/protocol/openid-connect/token
   ```
5. **Click "Update"**
6. **Wait for restart**
7. **Click "Deploy"**

### Alternative: Check Network

If `host.docker.internal` doesn't work, try:

1. Check if Node-RED and Keycloak are on same network:
   ```powershell
   docker network inspect urbo-backend-network
   ```

2. If on same network, use service name:
   ```
   http://urbo-backend-keycloak:8080/realms/orion/protocol/openid-connect/token
   ```

---

## ✅ Fix Error 2: pls.xml File (Parking Flow)

### The Problem
The parking flow tries to:
1. Download `pls.xml` from FTP server
2. Read the file
3. Parse it

This fails if:
- FTP credentials are not set
- FTP server is not accessible
- File doesn't exist on FTP server

### Solution Options:

#### Option 1: Set FTP Environment Variables (If You Have FTP Server)

Add these environment variables in Node-RED:

```
FTP_CLIENT_URL=your-ftp-server.com
FTP_CLIENT_USERNAME=your-username
FTP_CLIENT_PASSWORD=your-password
```

#### Option 2: Disable Parking Flow (If Not Needed)

1. Find the parking flow tab
2. Right-click on the flow tab
3. Select **"Disable"**
4. Click **"Deploy"**

#### Option 3: Comment Out File Read Nodes

1. Find nodes named "Read pls.xml"
2. Right-click → **"Disable"**
3. Click **"Deploy"**

---

## 🧪 Test After Fixing

### Test 1: Keycloak Connection

After updating `ORION_AUTH_URL`:

1. Click an inject node in a flow that uses authentication
2. Check debug panel
3. Should NOT see `ECONNREFUSED` errors
4. Should see successful authentication

### Test 2: Verify Keycloak URL

Test from Node-RED container:

```powershell
# Test from inside Node-RED container
docker exec urbo-backend-node-red curl -s http://host.docker.internal:8090/realms/orion/.well-known/openid-configuration
```

Should return JSON (not error).

---

## 📋 Complete Fix Checklist

- [ ] Update `ORION_AUTH_URL` to use `host.docker.internal:8090` or service name
- [ ] Click "Update" in environment variables
- [ ] Wait for Node-RED restart
- [ ] Click "Deploy"
- [ ] Test authentication - should work now
- [ ] For parking flow: Set FTP credentials OR disable flow
- [ ] Test flows again

---

## 🎯 Quick Fix Commands

### Check Current Environment Variables:
```powershell
# View Node-RED logs to see what URL it's trying
docker logs urbo-backend-node-red --tail 20
```

### Test Keycloak from Host:
```powershell
curl http://localhost:8090/realms/orion/.well-known/openid-configuration
```

### Test from Node-RED Container:
```powershell
docker exec urbo-backend-node-red curl http://host.docker.internal:8090/realms/orion/.well-known/openid-configuration
```

---

## 💡 Why This Happens

**Docker Networking:**
- `localhost` inside a container = the container itself
- `host.docker.internal` = the host machine (Windows/Mac)
- Service name (e.g., `urbo-backend-keycloak`) = other containers on same network

**Node-RED is in Docker**, so it needs to use:
- `host.docker.internal:8090` to reach Keycloak on your host
- OR `urbo-backend-keycloak:8080` if on same Docker network

---

## ✅ Most Important Fix

**Update `ORION_AUTH_URL` environment variable:**

From:
```
http://localhost:8090/realms/orion/protocol/openid-connect/token
```

To:
```
http://host.docker.internal:8090/realms/orion/protocol/openid-connect/token
```

This will fix the authentication errors!
