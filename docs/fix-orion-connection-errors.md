# Fix: Orion Connection Errors

## 🔴 Errors You're Seeing

### Error 1: "EPROTO" - TLS/SSL Protocol Error
```
RequestError: write EPROTO 486257141D7A0000
```
**Problem:** Trying to use HTTPS with invalid certificate or wrong protocol

### Error 2: "ECONNREFUSED" - Connection Refused
```
RequestError: ECONNREFUSED
```
**Problem:** Cannot connect to Orion Context Broker

### Warning: "msg properties can no longer override"
**Not critical** - Just a deprecation warning, can be ignored for now.

---

## ✅ Fix Error 1: EPROTO (TLS/SSL Error)

### The Problem
The `SC_ORION_SERVER` environment variable might be set to `https://` but Orion is running on `http://` (no SSL).

### Solution: Check SC_ORION_SERVER URL

**In Node-RED:**
1. **Menu (☰)** → **Settings** → **Environment Variables**
2. **Find `SC_ORION_SERVER`**
3. **Should be:**
   ```
   http://host.docker.internal:1026
   ```
   **NOT:**
   ```
   https://host.docker.internal:1026
   ```
   (No `s` in `http`)

4. **If it's `https://`, change to `http://`**
5. **Click "Update"**
6. **Wait for restart**
7. **Click "Deploy"**

---

## ✅ Fix Error 2: ECONNREFUSED (Connection Refused)

### The Problem
Node-RED can't reach Orion because:
- Wrong URL (using `localhost` instead of `host.docker.internal`)
- Wrong port
- Orion not running

### Solution: Update SC_ORION_SERVER

**In Node-RED Environment Variables:**

**Change `SC_ORION_SERVER` to:**
```
http://host.docker.internal:1026
```

**OR** if Node-RED and Orion are on same Docker network:
```
http://urbo-backend-orion:1026
```

### Step-by-Step:

1. **Open Node-RED:** http://127.0.0.1:1880
2. **Menu (☰)** → **Settings** → **Environment Variables**
3. **Find `SC_ORION_SERVER`**
4. **Set to:**
   ```
   http://host.docker.internal:1026
   ```
5. **Make sure:**
   - Starts with `http://` (not `https://`)
   - Uses `host.docker.internal` (not `localhost`)
   - Port is `1026` (Orion's port)
   - No spaces before or after
6. **Click "Update"**
7. **Wait for restart**
8. **Click "Deploy"**

---

## 🧪 Verify Orion is Running

### Check Orion Container:

```powershell
docker ps --filter "name=orion"
```

**Should show:** `urbo-backend-orion` with status "Up (healthy)"

### Test Orion from Host:

```powershell
# Test Orion directly
Invoke-WebRequest -Uri "http://localhost:1026/version" -UseBasicParsing
```

**Should return:** JSON with version info

### Test from Node-RED Container:

```powershell
# Test if Node-RED can reach Orion
docker exec urbo-backend-node-red curl http://host.docker.internal:1026/version
```

**Should return:** JSON (not error)

---

## 📋 Complete Environment Variables Checklist

Make sure these are set correctly:

### Required Variables:

1. **`SC_ORION_SERVER`**
   ```
   http://host.docker.internal:1026
   ```

2. **`ORION_AUTH_URL`**
   ```
   http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
   ```

3. **`SOEST_APP_USERNAME`**
   ```
   orion
   ```

4. **`SOEST_APP_PASSWORD`**
   ```
   orion
   ```

5. **`SOEST_APP_CLIENT_SECRET`**
   ```
   3YZ0rZkIxZdxcZdOnYCV4lFv82sGnLAF
   ```

---

## 🔍 Check Current Values

### In Node-RED:

1. **Menu (☰)** → **Settings** → **Environment Variables**
2. **Check each variable:**
   - `SC_ORION_SERVER` - should be `http://host.docker.internal:1026`
   - `ORION_AUTH_URL` - should be `http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token`
   - Both should start with `http://` (not `https://`)
   - Both should use `host.docker.internal` (not `localhost`)

---

## 🎯 Quick Fix Summary

**Two things to check:**

1. **`SC_ORION_SERVER`** should be:
   ```
   http://host.docker.internal:1026
   ```
   - Must start with `http://` (not `https://`)
   - Must use `host.docker.internal` (not `localhost`)

2. **Orion must be running:**
   ```powershell
   docker ps --filter "name=orion"
   ```

---

## 💡 Why These Errors Happen

### EPROTO Error:
- **Cause:** Using `https://` but server doesn't have valid SSL certificate
- **Fix:** Use `http://` instead

### ECONNREFUSED Error:
- **Cause:** Using `localhost` from inside Docker container
- **Fix:** Use `host.docker.internal` to reach host machine

---

## ✅ After Fixing

You should see:
- ✅ No `EPROTO` errors
- ✅ No `ECONNREFUSED` errors
- ✅ Successful connections to Orion
- ✅ Data being sent to Orion
- ✅ Flows working properly

---

## 🚀 Test After Fixing

1. **Click inject node** in any flow
2. **Check debug panel**
3. **Should see:**
   - ✅ Successful HTTP requests
   - ✅ Data sent to Orion
   - ✅ No connection errors

Try updating `SC_ORION_SERVER` first - that's the main issue!
