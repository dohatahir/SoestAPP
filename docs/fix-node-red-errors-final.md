# Fix Node-RED Errors - Final Solution

## 🔴 Two Main Errors

### Error 1: "POST Bearer token" - ECONNREFUSED
**Problem:** Cannot connect to Keycloak authentication

### Error 2: "Read pls.xml" - File Not Found
**Problem:** Parking flow trying to read file that doesn't exist

---

## ✅ Fix Error 1: Keycloak Connection

### The Problem
The subflow uses `env.get("ORION_AUTH_URL")` but Node-RED running in Docker can't reach `localhost:8090` from inside the container.

### Solution: Update Environment Variable

**In Node-RED:**
1. Menu (☰) → Settings → Environment Variables
2. Find `ORION_AUTH_URL`
3. **Change from:**
   ```
   http://localhost:8090/realms/orion/protocol/openid-connect/token
   ```
4. **Change to (use host.docker.internal):**
   ```
   http://host.docker.internal:8090/realms/orion/protocol/openid-connect/token
   ```
5. Click **"Update"**
6. Wait for restart
7. Click **"Deploy"**

### Alternative: Use Docker Service Name

If Node-RED and Keycloak are on the same Docker network:

1. Check network:
   ```powershell
   docker network inspect urbo-backend-network
   ```

2. If both are on the network, use:
   ```
   http://urbo-backend-keycloak:8080/realms/orion/protocol/openid-connect/token
   ```

**Note:** Keycloak uses port 8080 inside container, but 8090 on host.

---

## ✅ Fix Error 2: pls.xml File (Parking Flow)

### The Problem
The parking flow tries to:
1. Download `pls.xml` from FTP server
2. Read and parse the file

This fails because:
- FTP credentials are not set
- Or FTP server is not accessible

### Solution Options:

#### Option 1: Set FTP Credentials (If You Have FTP Server)

Add these environment variables in Node-RED:

```
FTP_CLIENT_URL=your-ftp-server.com
FTP_CLIENT_USERNAME=your-username
FTP_CLIENT_PASSWORD=your-password
```

#### Option 2: Disable Parking Flow (Recommended if Not Using FTP)

1. Find the **parking flow** tab
2. Right-click on the flow tab
3. Select **"Disable"**
4. Click **"Deploy"**

This will stop the errors from appearing.

#### Option 3: Disable File Read Nodes

1. Find nodes named **"Read pls.xml"**
2. Right-click each node
3. Select **"Disable"**
4. Click **"Deploy"**

---

## 🧪 Test After Fixing

### Test 1: Keycloak Connection

After updating `ORION_AUTH_URL`:

1. Click an inject node in any flow
2. Check debug panel
3. Should NOT see `ECONNREFUSED` errors
4. Should see successful authentication messages

### Test 2: Verify from Container

Test if Node-RED can reach Keycloak:

```powershell
# Test from inside Node-RED container
docker exec urbo-backend-node-red curl http://host.docker.internal:8090/realms/orion/.well-known/openid-configuration
```

**Should return:** JSON configuration (not error)

---

## 📋 Quick Fix Steps

1. **Update `ORION_AUTH_URL`:**
   - Change to: `http://host.docker.internal:8090/realms/orion/protocol/openid-connect/token`
   - Or: `http://urbo-backend-keycloak:8080/realms/orion/protocol/openid-connect/token`

2. **Click "Update"** in environment variables

3. **Wait for Node-RED restart**

4. **Click "Deploy"**

5. **For parking flow:** Either set FTP credentials OR disable the flow

6. **Test again** - errors should be gone!

---

## 🎯 Most Important Fix

**Change `ORION_AUTH_URL` from `localhost` to `host.docker.internal`:**

```
http://host.docker.internal:8090/realms/orion/protocol/openid-connect/token
```

This fixes the connection issue because:
- `localhost` inside Docker = the container itself
- `host.docker.internal` = your host machine (where Keycloak is running)

---

## 💡 Why These Errors Happen

### ECONNREFUSED
- Node-RED (in Docker) tries `localhost:8090`
- But `localhost` inside container ≠ your host machine
- Solution: Use `host.docker.internal` or service name

### pls.xml File Not Found
- Parking flow expects FTP server with credentials
- If you don't have FTP, disable the flow
- Or set FTP environment variables if you do have FTP

---

## ✅ After Fixing

You should see:
- ✅ No `ECONNREFUSED` errors
- ✅ No `pls.xml` errors (if flow disabled)
- ✅ Successful authentication
- ✅ Flows working properly

Try updating the `ORION_AUTH_URL` first - that's the main issue!
