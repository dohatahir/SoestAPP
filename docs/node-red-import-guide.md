# Node-RED Import Guide - Exact Files to Import

## 📁 Files Location

All Node-RED flow files are in: **`node-red-flows/`** directory (in your project root)

---

## 📋 Files to Import (In Order)

### Step 1: Import Subflows First (Required Dependencies)

These are reusable components that other flows depend on:

1. **`with-orion-access-token.json`**
   - Location: `node-red-flows/with-orion-access-token.json`
   - Purpose: Gets authentication token for Orion API

2. **`orion-char-encoder.json`**
   - Location: `node-red-flows/orion-char-encoder.json`
   - Purpose: Escapes special characters for Orion

3. **`to-berlin-time.json`**
   - Location: `node-red-flows/to-berlin-time.json`
   - Purpose: Converts dates to Berlin timezone

4. **`rate-limiter.json`**
   - Location: `node-red-flows/rate-limiter.json`
   - Purpose: Limits request rate to avoid overwhelming APIs

5. **`http-error-catching.json`**
   - Location: `node-red-flows/http-error-catching.json`
   - Purpose: Catches and logs HTTP errors

---

### Step 2: Import Main Flows (Data Flows)

These are the actual data integration flows:

6. **`events.json`**
   - Location: `node-red-flows/events.json`
   - Purpose: Fetches events from external API and sends to Orion

7. **`news.json`**
   - Location: `node-red-flows/news.json`
   - Purpose: Fetches news from external APIs and sends to Orion

8. **`parking.json`**
   - Location: `node-red-flows/parking.json`
   - Purpose: Fetches parking data and sends to Orion

9. **`pois.json`**
   - Location: `node-red-flows/pois.json`
   - Purpose: Fetches POI (Points of Interest) data and sends to Orion

10. **`citizen-services.json`**
    - Location: `node-red-flows/citizen-services.json`
    - Purpose: Fetches citizen services data and sends to Orion

11. **`waste.json`**
    - Location: `node-red-flows/waste.json`
    - Purpose: Fetches waste collection data and sends to Orion

---

## 🎯 How to Import in Node-RED

### Method 1: Import from File (Recommended)

1. Open Node-RED: http://127.0.0.1:1880
2. Click **Menu (☰)** → **Import**
3. Click **"select a file to import"**
4. Navigate to: `D:\work\neeeeew\soest-city-app\node-red-flows\`
5. Select each file one by one (start with subflows, then main flows)
6. Click **"Import"** button

### Method 2: Copy-Paste JSON

1. Open Node-RED: http://127.0.0.1:1880
2. Click **Menu (☰)** → **Import**
3. Open the JSON file in a text editor
4. Copy all the content
5. Paste into Node-RED import dialog
6. Click **"Import"**

---

## 📂 Full File Paths

```
D:\work\neeeeew\soest-city-app\node-red-flows\
├── with-orion-access-token.json      ← Import first
├── orion-char-encoder.json           ← Import second
├── to-berlin-time.json                ← Import third
├── rate-limiter.json                  ← Import fourth
├── http-error-catching.json          ← Import fifth
├── events.json                        ← Import sixth
├── news.json                          ← Import seventh
├── parking.json                       ← Import eighth
├── pois.json                          ← Import ninth
├── citizen-services.json              ← Import tenth
└── waste.json                         ← Import eleventh
```

---

## ⚠️ Important: Import Order

**Must import subflows BEFORE main flows!**

If you import main flows first, you'll get errors because they depend on the subflows.

**Correct order:**
1. All 5 subflows first
2. Then all 6 main flows

---

## ✅ After Importing

1. **Set Environment Variables:**
   - Menu → Settings → Environment Variables
   - Add: `SC_ORION_SERVER`, `ORION_AUTH_URL`, etc.

2. **Update API URLs:**
   - Edit each flow's HTTP request nodes
   - Change Soest URLs to your village's APIs

3. **Deploy:**
   - Click **"Deploy"** button (top right)

---

## 🧪 Quick Test

After importing `events.json`:

1. Find the "inject" node (blue button)
2. Click the button
3. Check debug panel (right sidebar) for output
4. Check Orion: `curl "http://localhost:1026/v2/entities?options=keyValues"`

---

## 📝 Summary

**All files are in:** `node-red-flows/` directory

**Import these 11 files:**
- 5 subflows (import first)
- 6 main flows (import after subflows)

**Full path:** `D:\work\neeeeew\soest-city-app\node-red-flows\`
