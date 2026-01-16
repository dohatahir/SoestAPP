# How to Add Environment Variables in Node-RED

## ✅ Step-by-Step: Adding Environment Variables

### Step 1: Open Environment Variables Settings

1. Click **Menu (☰)** (top right)
2. Click **Settings**
3. Click **Environment Variables** (or "Context" → "Environment Variables")

---

### Step 2: Add Each Variable One by One

For each variable, click **"Add"** or **"+"** button and enter:

#### Variable 1: SC_ORION_SERVER
- **Name:** `SC_ORION_SERVER`
- **Value:** `http://localhost:1026`
- Click **"Add"** or **"Save"**

#### Variable 2: ORION_AUTH_URL
- **Name:** `ORION_AUTH_URL`
- **Value:** `http://localhost:8090/realms/orion/protocol/openid-connect/token`
- Click **"Add"** or **"Save"**

#### Variable 3: SOEST_APP_USERNAME
- **Name:** `SOEST_APP_USERNAME`
- **Value:** `orion`
- Click **"Add"** or **"Save"**

#### Variable 4: SOEST_APP_PASSWORD
- **Name:** `SOEST_APP_PASSWORD`
- **Value:** `orion`
- Click **"Add"** or **"Save"**

#### Variable 5: SOEST_APP_CLIENT_SECRET
- **Name:** `SOEST_APP_CLIENT_SECRET`
- **Value:** `3YZ0rZkIxZdxcZdOnYCV4lFv82sGnLAF`
- Click **"Add"** or **"Save"**

---

### Step 3: Save/Update

After adding all variables:
1. Click **"Update"** or **"Save"** button
2. Node-RED will restart (this is normal)
3. Wait for it to reload

---

## 📋 Complete List to Add

Add these 5 variables:

```
1. SC_ORION_SERVER = http://localhost:1026
2. ORION_AUTH_URL = http://localhost:8090/realms/orion/protocol/openid-connect/token
3. SOEST_APP_USERNAME = orion
4. SOEST_APP_PASSWORD = orion
5. SOEST_APP_CLIENT_SECRET = 3YZ0rZkIxZdxcZdOnYCV4lFv82sGnLAF
```

---

## ✅ After Adding All Variables

1. **Click "Update" or "Save"**
2. **Wait for Node-RED to restart** (you'll see a message)
3. **Click "Deploy"** button (top right)
4. **Test a flow** - errors should be gone!

---

## 🧪 Verify Variables Are Set

After adding, you can verify:

1. Open any function node
2. In the code, you can use: `env.get("SC_ORION_SERVER")`
3. Or check in debug panel when flow runs

---

## ⚠️ Important Notes

- **Variable names are case-sensitive!** Use exact names shown above
- **No spaces** around the `=` sign when adding
- **After adding, Node-RED restarts** - this is normal
- **Click Deploy** after restart to activate flows

---

## 🎯 Quick Reference

**Menu Path:**
```
Menu (☰) → Settings → Environment Variables
```

**Variables to Add:**
- `SC_ORION_SERVER` = `http://localhost:1026`
- `ORION_AUTH_URL` = `http://localhost:8090/realms/orion/protocol/openid-connect/token`
- `SOEST_APP_USERNAME` = `orion`
- `SOEST_APP_PASSWORD` = `orion`
- `SOEST_APP_CLIENT_SECRET` = `3YZ0rZkIxZdxcZdOnYCV4lFv82sGnLAF`

---

## ✅ After All Variables Added

1. Click **"Update"** or **"Save"**
2. Wait for restart
3. Click **"Deploy"**
4. Test flows - they should work now!
