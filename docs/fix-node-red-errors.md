# Fix Node-RED Errors

## 🔴 Errors You're Seeing

### Error 1: "POST Bearer token" - ECONNREFUSED
**Problem:** Cannot connect to Keycloak authentication server
**Error:** `RequestError: ECONNREFUSED`

### Error 2: "extract bearer token" - SyntaxError
**Problem:** Trying to parse error response as JSON
**Error:** `SyntaxError: Unexpected token 'R', "Request…"`
**Cause:** Happens because Error 1 failed, so it's trying to parse an error object

### Error 3: "Read pls.xml" - File Not Found
**Problem:** Flow trying to read a file that doesn't exist
**Error:** `ENOENT: no such file or directory`

---

## ✅ Fix Error 1 & 2: Keycloak Connection

### Step 1: Check if Keycloak is Running

```powershell
docker ps --filter "name=keycloak"
```

**Should show:** `urbo-backend-keycloak` with status "Up"

### Step 2: If Keycloak is Not Running

```powershell
cd urbo-cms/backend/docker
docker-compose up -d keycloak
```

Wait 30-60 seconds for Keycloak to start.

### Step 3: Verify Keycloak is Accessible

```powershell
# Test Keycloak
curl http://localhost:8090/realms/orion/.well-known/openid-configuration
```

**Should return:** JSON configuration

### Step 4: Check Environment Variable

In Node-RED:
1. Menu → Settings → Environment Variables
2. Verify `ORION_AUTH_URL` is set to:
   ```
   http://localhost:8090/realms/orion/protocol/openid-connect/token
   ```

### Step 5: If Using Kong Instead

If you're using Kong gateway, the URL might be different. Check your setup.

---

## ✅ Fix Error 3: Missing pls.xml File

### Option 1: Disable the Flow (If Not Needed)

1. Find the flow that reads `pls.xml`
2. Disable it:
   - Right-click on the flow tab
   - Select "Disable"
   - Or delete the nodes that read the file

### Option 2: Create the File (If Needed)

If you need this file:

1. Find which flow needs `pls.xml`
2. Check what the flow expects
3. Create the file in the expected location
4. Or update the flow to point to correct file path

### Option 3: Update File Path

1. Find the "file" node that reads `pls.xml`
2. Double-click it
3. Update the path to point to correct file
4. Or remove the node if not needed

---

## 🔍 How to Find Which Flow Has the Error

### In Node-RED:

1. Look at the error message - it shows the node name
2. Search for that node in your flows
3. Click on the node to see its configuration
4. Check what it's trying to do

### For "Read pls.xml":
- Search for "file" nodes in your flows
- Look for nodes that read files
- Check their file paths

---

## 🧪 Test After Fixing

### Test 1: Check Keycloak

```powershell
# Should return JSON
curl http://localhost:8090/realms/orion/.well-known/openid-configuration
```

### Test 2: Test Authentication

In Node-RED:
1. Find a flow that uses authentication
2. Click inject node
3. Check debug panel
4. Should NOT see ECONNREFUSED errors

### Test 3: Check All Services

```powershell
# Check all services are running
docker ps --filter "name=keycloak"
docker ps --filter "name=orion"
docker ps --filter "name=mongo"
```

---

## 📋 Quick Fix Checklist

- [ ] Check Keycloak is running: `docker ps --filter "name=keycloak"`
- [ ] Start Keycloak if not running: `docker-compose up -d keycloak`
- [ ] Verify Keycloak URL in environment variables
- [ ] Test Keycloak: `curl http://localhost:8090/realms/orion/.well-known/openid-configuration`
- [ ] Find and fix/disable flow that reads `pls.xml`
- [ ] Click Deploy in Node-RED
- [ ] Test flows again

---

## 🎯 Most Likely Issue

**Keycloak is not running or not accessible.**

**Quick fix:**
```powershell
cd urbo-cms/backend/docker
docker-compose up -d keycloak
```

Wait 30 seconds, then test again in Node-RED.

---

## 💡 About the Errors

### ECONNREFUSED
- **Means:** Cannot connect to server
- **Cause:** Service not running or wrong URL
- **Fix:** Start the service or fix the URL

### SyntaxError in "extract bearer token"
- **Means:** Trying to parse error as JSON
- **Cause:** Previous request failed
- **Fix:** Fix the connection issue first (Error 1)

### ENOENT (pls.xml)
- **Means:** File not found
- **Cause:** Flow expects a file that doesn't exist
- **Fix:** Create file, update path, or disable flow

---

Let me check if Keycloak is running for you!
