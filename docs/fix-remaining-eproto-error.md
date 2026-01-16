# Fix: Remaining EPROTO Error on "Fetch Orion Entities"

## ✅ Great Progress!

Your flows are mostly working:
- ✅ Citizen Services: `statusCode: 204` ✅
- ✅ POIs: `statusCode: 204` ✅
- ✅ URLs are correct: `http://host.docker.internal:10...`

## ⚠️ Remaining Issues

### Issue 1: EPROTO Error on "Fetch Orion Entities"
Still getting:
```
RequestError: write EPROTO 486257141D7A0000
```

**Cause:** The node has a hardcoded `https://` URL that doesn't work locally.

### Issue 2: statusCode 400 (Bad Request)
One request returned `400` - this might be:
- Invalid data format
- Missing required fields
- But then it works (204), so might be specific data item

---

## ✅ Fix: Update "Fetch Orion Entities" Node

### The Problem

The "Fetch Orion Entities" node has a hardcoded URL:
```
https://apim.5fswf.beispiel-stadt.de/gateway/fiware/ngsi/v2/entities...
```

This is a production URL that:
- Uses `https://` (causes EPROTO error)
- Points to a server that doesn't exist locally

### Solution: Use Environment Variable

#### Step 1: Update "Set Initial Params" Function Node

1. **Find "Set Initial Params"** function node (before "Fetch Orion Entities")
2. **Double-click it**
3. **Check the code** - should look like this:

```javascript
flow.set('offset', 0);
flow.set('entitiesFetched', []);
let orionServer = env.get("SC_ORION_SERVER");

msg.headers = {
    'Authorization': msg.headers.Authorization,
    'Fiware-Service': 'soest_dataspace',
    'Fiware-ServicePath': '/events',
};

msg.limit = 500;
msg.offset = 0;

// ADD THIS LINE:
msg.url = orionServer + "/v2/entities?limit=" + msg.limit + "&offset=" + msg.offset + "&options=keyValues&options=count";

return msg;
```

4. **Add the `msg.url` line** (if not already there)
5. **Click "Done"**

#### Step 2: Update "Fetch Orion Entities" HTTP Request Node

1. **Find "Fetch Orion Entities"** HTTP request node
2. **Double-click it**
3. **Change "URL" field:**
   - **From:** `https://apim.5fswf.beispiel-stadt.de/gateway/fiware/ngsi/v2/entities?limit={{limit}}&offset={{offset}}&options=keyValues&options=count`
   - **To:** Leave it **empty** (or use `{{url}}` if using template)
   - The URL will be set by the function node before it
4. **Check "TLS" dropdown:**
   - Set to **"None"** or **"Use system default"**
5. **Click "Done"**
6. **Click "Deploy"**

---

## 🔍 Alternative: Direct URL Fix

If you prefer to set the URL directly in the HTTP request node:

1. **Double-click "Fetch Orion Entities"** node
2. **Change URL to:**
   ```
   http://host.docker.internal:1026/v2/entities?limit={{limit}}&offset={{offset}}&options=keyValues&options=count
   ```
3. **Set TLS to "None"**
4. **Click "Done"**
5. **Click "Deploy"**

---

## ⚠️ About statusCode 400

The `400 Bad Request` error you saw once might be:
- A specific data item with invalid format
- Missing required field in one entity
- But it's working now (204), so might be resolved

**If it keeps happening:**
1. Check the debug panel for the specific request
2. Look at the `originalPayload` to see what data caused the error
3. Check if all required fields are present

---

## 📋 Complete Fix Checklist

- [ ] Update "Set Initial Params" function to set `msg.url`
- [ ] Update "Fetch Orion Entities" node URL (empty or use `{{url}}`)
- [ ] Set TLS to "None" in "Fetch Orion Entities" node
- [ ] Click "Deploy"
- [ ] Test Events flow
- [ ] Should see no EPROTO errors

---

## ✅ After Fixing

You should see:
- ✅ No EPROTO errors
- ✅ `statusCode: 200` or `204` for "Fetch Orion Entities"
- ✅ All flows working perfectly
- ✅ Data successfully fetched from Orion

---

## 💡 Why This Happens

The flow was designed for production with:
- Gateway URL (`apim.5fswf.beispiel-stadt.de`)
- HTTPS with proper certificates
- Different network setup

For local development, you need:
- Direct Orion URL (`host.docker.internal:1026`)
- HTTP (not HTTPS)
- Local network

---

## 🎯 Quick Fix Summary

**Just change the URL in "Fetch Orion Entities" node:**

From:
```
https://apim.5fswf.beispiel-stadt.de/gateway/fiware/ngsi/v2/entities?...
```

To:
```
http://host.docker.internal:1026/v2/entities?limit={{limit}}&offset={{offset}}&options=keyValues&options=count
```

And set TLS to "None". That's it!

---

**Fix that one node and you're done!** 🚀
