# What to Do After Importing Node-RED Flows

## ✅ Step-by-Step Checklist

### Step 1: Set Environment Variables

Node-RED needs these environment variables to connect to Orion and Keycloak.

1. **Click Menu (☰)** → **Settings** → **Environment Variables**
2. **Add these variables:**

```
SC_ORION_SERVER=http://localhost:1026
ORION_AUTH_URL=http://localhost:8090/realms/orion/protocol/openid-connect/token
SOEST_APP_USERNAME=orion
SOEST_APP_PASSWORD=orion
SOEST_APP_CLIENT_SECRET=3YZ0rZkIxZdxcZdOnYCV4lFv82sGnLAF
```

3. **Click "Update"** or "Save"

**Note:** If you're using Kong gateway instead of direct Orion, use:
```
SC_ORION_SERVER=http://localhost:8000/orion
```

---

### Step 2: Update API URLs for Your Village

Each flow has HTTP request nodes that fetch data from external APIs. Update them to your village's APIs.

#### For Events Flow:
1. Find the HTTP request node (usually named "GET Veranstaltungen" or similar)
2. Double-click it
3. Change **URL** from `https://kalender-soest.de/api/kalender` to your village's events API
4. Click **"Done"**

#### For News Flow:
1. Find HTTP request nodes for news sources
2. Update URLs to your village's news APIs

#### For Other Flows:
- **Parking:** Update parking API URL
- **POIs:** Update POI API URL
- **Citizen Services:** Update citizen services API URL
- **Waste:** Update waste collection API URL

---

### Step 3: Update Transformation Functions (If Needed)

If your village's API returns data in a different format than Soest's API, you need to update the transformation functions.

1. Find the **"function"** node (usually named "Transform to Entities" or similar)
2. Double-click it
3. Update the JavaScript code to match your API's data structure
4. Click **"Done"**

**Example:** If your API uses `eventName` instead of `name`, update the code:
```javascript
// Change from:
"name": item.name

// To:
"name": item.eventName
```

---

### Step 4: Deploy Flows

1. Click the **"Deploy"** button (top right, red button)
2. Wait for confirmation (button should turn gray)
3. Flows are now active!

---

### Step 5: Test a Flow

1. Find an **"inject"** node (blue button icon)
2. Click the small button on the inject node
3. Check the **debug panel** (right sidebar, "debug" tab)
4. You should see output messages

---

### Step 6: Verify Data Reached Orion

After triggering a flow, check if data is in Orion:

```powershell
# Check events
curl "http://localhost:1026/v2/entities?type=Event&options=keyValues"

# Check all entities
curl "http://localhost:1026/v2/entities?options=keyValues"
```

---

### Step 7: Enable Backend Schedulers (Optional)

To automatically sync data from Orion to your database:

**File:** `urbo-cms/backend/urbo-core/src/main/resources/application-local.properties`

Change from:
```properties
urbo.scheduler.event.enabled=false
urbo.scheduler.news.enabled=false
```

To:
```properties
urbo.scheduler.event.enabled=true
urbo.scheduler.news.enabled=true
urbo.scheduler.poi.enabled=true
urbo.scheduler.parking.enabled=true
urbo.scheduler.waste-collection.enabled=true
urbo.scheduler.citizen-service.enabled=true
```

**Then restart backend** for changes to take effect.

---

## 🎯 Quick Checklist

After importing, do this:

- [ ] Set environment variables (Step 1)
- [ ] Update API URLs in flows (Step 2)
- [ ] Update transformation functions if needed (Step 3)
- [ ] Click Deploy button (Step 4)
- [ ] Test a flow with inject node (Step 5)
- [ ] Check debug panel for output (Step 5)
- [ ] Verify data in Orion (Step 6)
- [ ] Enable backend schedulers (Step 7)

---

## 🔍 How to Find Nodes to Update

### Find HTTP Request Nodes:
1. Look for nodes with **"http request"** label
2. Usually have a globe icon
3. Double-click to edit URL

### Find Function Nodes:
1. Look for nodes with **"function"** label
2. Usually have a code icon `</>`
3. Double-click to edit JavaScript code

### Find Inject Nodes:
1. Look for blue button nodes
2. Usually labeled "inject" or "POST"
3. Click the button to trigger flow

---

## 🧪 Testing Your Setup

### Test 1: Trigger Events Flow
1. Find events flow
2. Click inject node button
3. Check debug panel - should show messages
4. Check Orion: `curl "http://localhost:1026/v2/entities?type=Event&options=keyValues"`

### Test 2: Check for Errors
1. Look for **red dots** on nodes (indicates errors)
2. Click red nodes to see error messages
3. Fix errors (usually missing environment variables or wrong URLs)

### Test 3: Verify Orion Connection
1. Check debug panel for connection errors
2. Test Orion directly: `curl http://localhost:1026/version`
3. Should return version info

---

## 📝 Common Issues After Import

### Issue 1: Red Error Dots on Nodes
**Cause:** Missing subflows or environment variables
**Fix:** 
- Make sure all 5 subflows are imported
- Set environment variables (Step 1)
- Click Deploy

### Issue 2: "Cannot connect to Orion"
**Cause:** Wrong Orion URL or Orion not running
**Fix:**
- Check `SC_ORION_SERVER` environment variable
- Verify Orion is running: `docker ps --filter "name=orion"`
- Test: `curl http://localhost:1026/version`

### Issue 3: "Authentication failed"
**Cause:** Wrong Keycloak credentials
**Fix:**
- Check `ORION_AUTH_URL` environment variable
- Verify Keycloak is running: `docker ps --filter "name=keycloak"`
- Check credentials in environment variables

### Issue 4: "API returned no data"
**Cause:** Wrong API URL or API format changed
**Fix:**
- Update HTTP request node URL
- Update transformation function to match your API format

---

## ✅ Summary: After Import Checklist

1. ✅ **Set Environment Variables** - Required for Orion connection
2. ✅ **Update API URLs** - Point to your village's APIs
3. ✅ **Update Transformations** - Match your API data format
4. ✅ **Deploy** - Activate flows
5. ✅ **Test** - Trigger flows and check output
6. ✅ **Verify** - Check data reached Orion
7. ✅ **Enable Schedulers** - Auto-sync to database (optional)

---

## 🚀 Next Steps

Once everything is working:

1. **Flows will run automatically** based on their schedule (inject nodes)
2. **Data flows:** External API → Node-RED → Orion → Backend → Database
3. **Check database** to see your data:
   ```bash
   docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT * FROM event LIMIT 5;"
   ```

---

Need help with a specific step? Let me know which one!
