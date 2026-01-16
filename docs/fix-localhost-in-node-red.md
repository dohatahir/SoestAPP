# Fix: Using localhost Instead of host.docker.internal

## 🔴 Problem in Your Screenshot

The debug panel shows:
```
url: "http://localhost:1026/v2/op/up..."
statusCode: "ECONNREFUSED"
```

**The problem:** Node-RED is using `localhost:1026` but it's running inside Docker, so `localhost` refers to the container itself, not your host machine.

---

## ✅ Fix: Update SC_ORION_SERVER

### In Node-RED:

1. **Menu (☰)** → **Settings** → **Environment Variables**
2. **Find `SC_ORION_SERVER`**
3. **Currently it's probably:**
   ```
   http://localhost:1026
   ```
4. **Change it to:**
   ```
   http://host.docker.internal:1026
   ```
5. **Make sure:**
   - Starts with `http://` (NOT `https://`)
   - Uses `host.docker.internal` (NOT `localhost`)
   - Port is `1026`
   - No spaces before or after
6. **Click "Update"**
7. **Wait for restart** (about 10-30 seconds)
8. **Click "Deploy"**

---

## 🔍 Why This Happens

### Docker Networking:
- `localhost` inside a container = the container itself
- `host.docker.internal` = your host machine (where Orion is running)

### Your Flow:
The flow uses `env.get("SC_ORION_SERVER")` to build URLs. If the environment variable is set to `localhost`, it won't work from inside Docker.

---

## 🧪 Verify After Fixing

### Step 1: Check Environment Variable

After updating, the debug panel should show:
```
url: "http://host.docker.internal:1026/v2/op/up..."
```

**NOT:**
```
url: "http://localhost:1026/v2/op/up..."
```

### Step 2: Test the Flow

1. **Click the inject node** (blue button) in your Events flow
2. **Check debug panel**
3. **Should see:**
   - ✅ No `ECONNREFUSED` errors
   - ✅ No `EPROTO` errors
   - ✅ Successful HTTP requests
   - ✅ `statusCode: 200` or similar success code

---

## 📋 Complete Environment Variables Checklist

Make sure ALL these are correct:

### 1. SC_ORION_SERVER
```
http://host.docker.internal:1026
```
- ✅ `http://` (NOT `https://`)
- ✅ `host.docker.internal` (NOT `localhost`)

### 2. ORION_AUTH_URL
```
http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
```
- ✅ `http://` (NOT `https://`)
- ✅ `host.docker.internal` (NOT `localhost`)
- ✅ `swcode` realm (NOT `orion`)

### 3. Other Variables
- `SOEST_APP_USERNAME=orion`
- `SOEST_APP_PASSWORD=orion`
- `SOEST_APP_CLIENT_SECRET=3YZ0rZkIxZdxcZdOnYCV4lFv82sGnLAF`

---

## 🎯 Quick Fix

**Just change this one variable:**

```
SC_ORION_SERVER
FROM: http://localhost:1026
TO:   http://host.docker.internal:1026
```

Then:
1. Click "Update"
2. Wait for restart
3. Click "Deploy"
4. Test again

---

## ✅ After Fixing

You should see in the debug panel:
- ✅ `url: "http://host.docker.internal:1026/..."`
- ✅ `statusCode: 200` (or other success code)
- ✅ No `ECONNREFUSED` errors
- ✅ No `EPROTO` errors
- ✅ Successful data flow

---

## 💡 Why Both Errors?

### ECONNREFUSED:
- **Cause:** Using `localhost` from inside Docker
- **Fix:** Use `host.docker.internal`

### EPROTO:
- **Cause:** Using `https://` when server doesn't have SSL
- **Fix:** Use `http://` (not `https://`)

Both are fixed by using:
```
http://host.docker.internal:1026
```

---

**Update `SC_ORION_SERVER` now and the errors should disappear!**
