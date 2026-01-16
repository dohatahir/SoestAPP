# Fix: "non-http transport requested" Error

## 🔴 Error

```
"non-http transport requested"
```

This error means Node-RED's HTTP request node can't parse the URL correctly.

---

## ✅ Fix: Check ORION_AUTH_URL Format

### The Problem

The `ORION_AUTH_URL` environment variable must:
1. Start with `http://` or `https://`
2. Be a complete, valid URL
3. Not have any extra spaces or characters

---

## 🔍 Step 1: Check Current Value

### In Node-RED:

1. **Menu (☰)** → **Settings** → **Environment Variables**
2. **Find `ORION_AUTH_URL`**
3. **Check the value** - it should look exactly like this:

```
http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
```

### Common Mistakes:

❌ **Wrong:**
```
host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
```
(Missing `http://`)

❌ **Wrong:**
```
http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token 
```
(Extra space at end)

❌ **Wrong:**
```
http://localhost:8090/realms/swcode/protocol/openid-connect/token
```
(Using `localhost` instead of `host.docker.internal`)

✅ **Correct:**
```
http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
```

---

## ✅ Step 2: Fix the URL

### Option 1: Use host.docker.internal (Windows/Mac)

1. **Open Environment Variables**
2. **Find `ORION_AUTH_URL`**
3. **Set to:**
   ```
   http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
   ```
4. **Make sure:**
   - Starts with `http://`
   - No spaces before or after
   - Uses `swcode` (not `orion`)
5. **Click "Update"**
6. **Wait for restart**
7. **Click "Deploy"**

### Option 2: Use Docker Service Name (If on Same Network)

If Node-RED and Keycloak are on the same Docker network:

1. **Set `ORION_AUTH_URL` to:**
   ```
   http://urbo-backend-keycloak:8080/realms/swcode/protocol/openid-connect/token
   ```
   **Note:** Port is `8080` (inside container), not `8090`

2. **Click "Update"**
3. **Wait for restart**
4. **Click "Deploy"**

### Option 3: Use 127.0.0.1 (If Node-RED Not in Docker)

If Node-RED is running directly (not in Docker):

1. **Set `ORION_AUTH_URL` to:**
   ```
   http://127.0.0.1:8090/realms/swcode/protocol/openid-connect/token
   ```

---

## 🧪 Step 3: Test the URL

### Test from Command Line:

```powershell
# Test if URL is accessible
Invoke-WebRequest -Uri "http://localhost:8090/realms/swcode/.well-known/openid-configuration" -UseBasicParsing
```

Should return JSON (not error).

### Test from Node-RED Container:

```powershell
# Test if Node-RED can reach Keycloak
docker exec urbo-backend-node-red curl http://host.docker.internal:8090/realms/swcode/.well-known/openid-configuration
```

Should return JSON configuration.

---

## 🔍 Step 4: Check HTTP Request Node Configuration

If the URL is correct but still getting error:

1. **Find the "POST Bearer token" node** in the "With Orion Access Token" subflow
2. **Double-click it**
3. **Check "URL" field:**
   - Should be empty (gets set by function node)
   - Or should be: `{{$env("ORION_AUTH_URL")}}`
4. **Check "Method"** is set to `POST`
5. **Click "Done"**
6. **Click "Deploy"**

---

## 📋 Complete Fix Checklist

- [ ] Open Node-RED → Settings → Environment Variables
- [ ] Find `ORION_AUTH_URL`
- [ ] Verify it starts with `http://`
- [ ] Verify it uses `swcode` realm (not `orion`)
- [ ] Verify no extra spaces
- [ ] Set to: `http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token`
- [ ] Click "Update"
- [ ] Wait for restart
- [ ] Click "Deploy"
- [ ] Test - should work now!

---

## 🎯 Most Likely Issue

**The URL is missing `http://` at the beginning!**

Make sure it's:
```
http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
```

NOT:
```
host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
```

---

## 💡 Why This Happens

Node-RED's HTTP request node needs:
- **Protocol:** `http://` or `https://`
- **Host:** `host.docker.internal` or service name
- **Port:** `8090` (host) or `8080` (container)
- **Path:** `/realms/swcode/protocol/openid-connect/token`

If any part is missing or wrong, you get "non-http transport requested".

---

## ✅ After Fixing

You should see:
- ✅ No "non-http transport requested" errors
- ✅ Successful authentication
- ✅ Bearer token received
- ✅ Flows working properly

Try updating the URL format first - that's usually the issue!
