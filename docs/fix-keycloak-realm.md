# Fix: Wrong Keycloak Realm Name

## 🔴 Problem Found!

Your Keycloak realm is called **`swcode`**, but the Node-RED environment variable is pointing to **`orion`**!

This is why you're getting `ECONNREFUSED` errors.

---

## ✅ Fix: Update Environment Variable

### In Node-RED:

1. **Menu (☰)** → **Settings** → **Environment Variables**
2. **Find `ORION_AUTH_URL`**
3. **Change from:**
   ```
   http://localhost:8090/realms/orion/protocol/openid-connect/token
   ```
4. **Change to:**
   ```
   http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
   ```
5. **Click "Update"**
6. **Wait for restart**
7. **Click "Deploy"**

---

## 🎯 Two Changes Needed

1. **Change `localhost` to `host.docker.internal`** (so Node-RED in Docker can reach Keycloak)
2. **Change `orion` to `swcode`** (correct realm name)

---

## 🧪 Test After Fixing

After updating:

1. Click an inject node
2. Check debug panel
3. Should NOT see `ECONNREFUSED` errors
4. Should see successful authentication

---

## ✅ Complete Correct URL

```
http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token
```

**Why:**
- `host.docker.internal` = reach host machine from Docker container
- `8090` = Keycloak port on host
- `swcode` = your actual realm name (not `orion`)

---

## 📋 Quick Fix Checklist

- [ ] Open Node-RED environment variables
- [ ] Find `ORION_AUTH_URL`
- [ ] Change to: `http://host.docker.internal:8090/realms/swcode/protocol/openid-connect/token`
- [ ] Click "Update"
- [ ] Wait for restart
- [ ] Click "Deploy"
- [ ] Test - errors should be gone!

---

This should fix the authentication errors!
