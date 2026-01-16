# What Should Work After Setting Up Node-RED

## ✅ What Should Be Working Now

After importing flows and setting environment variables, here's what should work:

---

## 1. ✅ Flows Are Loaded

- **You should see:** Multiple flow tabs in Node-RED (Events, News, Parking, etc.)
- **Check:** Look at the top of Node-RED - you should see tabs like "Flow 1", "Flow 2", etc.

---

## 2. ✅ Subflows Are Available

- **You should see:** Subflows in the left palette under "subflows" section
- **Check:** Look at left sidebar → Scroll down → See "subflows" section
- **Should include:** "With Orion Access Token", "Rate limiter", "toBerlinTime", etc.

---

## 3. ✅ No Red Error Dots

- **You should see:** No red dots on nodes (red dots = errors)
- **Check:** Look at all flows - nodes should be normal colors (blue, green, gray)
- **If red dots:** Click on them to see error message

---

## 4. ✅ Environment Variables Are Set

- **You should see:** Variables accessible in flows
- **Check:** Open any function node → Can use `env.get("SC_ORION_SERVER")`
- **Test:** Variables should resolve when flows run

---

## 5. ✅ Flows Can Connect to Orion

- **What works:** Flows can send data to Orion Context Broker
- **Test:** Trigger a flow → Check if data appears in Orion

---

## 🧪 How to Test What's Working

### Test 1: Check Flows Are Loaded

1. Look at Node-RED interface
2. You should see multiple flow tabs
3. Each tab should have nodes connected together

**✅ Working if:** You see flows with nodes connected

---

### Test 2: Check for Errors

1. Look at all nodes in all flows
2. Check for **red dots** on nodes
3. Click red nodes to see error messages

**✅ Working if:** No red dots anywhere

**❌ Not working if:** Red dots appear (usually means missing subflows or env vars)

---

### Test 3: Test a Flow Manually

1. Find an **"inject"** node (blue button icon)
2. Click the small button on the inject node
3. Check **debug panel** (right sidebar, "debug" tab)
4. You should see messages appear

**✅ Working if:** Messages appear in debug panel

**❌ Not working if:** No messages or error messages

---

### Test 4: Check Data Reaches Orion

After triggering a flow:

```powershell
# Check if events are in Orion
curl "http://localhost:1026/v2/entities?type=Event&options=keyValues"

# Check all entities
curl "http://localhost:1026/v2/entities?options=keyValues"
```

**✅ Working if:** You see JSON data (even if empty array `[]`)

**❌ Not working if:** Connection error or empty response

---

### Test 5: Check Automatic Scheduling

Some flows have **inject nodes** that run automatically:

1. Look for inject nodes with a clock icon
2. They should trigger automatically based on schedule
3. Check debug panel periodically - should see new messages

**✅ Working if:** Messages appear automatically in debug panel

---

## 🎯 Expected Behavior

### When You Click an Inject Node:

1. **Debug panel shows:** Messages flowing through the flow
2. **No errors:** All nodes process successfully
3. **Data sent to Orion:** HTTP request to Orion succeeds
4. **Orion receives data:** Entities appear in Orion

### When Flow Runs Automatically:

1. **Inject node triggers:** Based on schedule (e.g., every 2 hours)
2. **Flow executes:** Fetches data from external API
3. **Data transforms:** Converts to FIWARE format
4. **Sends to Orion:** POST request to Orion
5. **Orion stores:** Data is now in Orion
6. **Backend syncs:** Backend scheduler fetches from Orion (if enabled)
7. **Database updated:** Data appears in PostgreSQL

---

## 🔍 What to Check If Something Doesn't Work

### Issue: Red Error Dots

**Check:**
1. Are all 5 subflows imported?
2. Are environment variables set?
3. Click red node → Read error message

**Fix:**
- Import missing subflows
- Add missing environment variables
- Click Deploy

---

### Issue: No Messages in Debug Panel

**Check:**
1. Is debug panel open? (right sidebar, "debug" tab)
2. Did you click inject node?
3. Are there errors in the flow?

**Fix:**
- Open debug panel
- Click inject node again
- Check for errors

---

### Issue: "Cannot connect to Orion"

**Check:**
1. Is Orion running? `docker ps --filter "name=orion"`
2. Is `SC_ORION_SERVER` variable correct?
3. Test: `curl http://localhost:1026/version`

**Fix:**
- Start Orion if not running
- Check environment variable value
- Verify Orion is accessible

---

### Issue: "Authentication failed"

**Check:**
1. Is Keycloak running? `docker ps --filter "name=keycloak"`
2. Are credentials correct in environment variables?
3. Test: `curl http://localhost:8090/realms/orion/.well-known/openid-configuration`

**Fix:**
- Start Keycloak if not running
- Verify credentials in environment variables

---

## ✅ Complete Working Checklist

After setup, these should all work:

- [ ] Node-RED loads without errors
- [ ] All flows are visible in tabs
- [ ] All subflows are imported
- [ ] No red error dots on nodes
- [ ] Environment variables are set
- [ ] Can click inject nodes
- [ ] Debug panel shows messages
- [ ] Flows can connect to Orion
- [ ] Data appears in Orion after flow runs
- [ ] Backend can fetch from Orion (if schedulers enabled)

---

## 🎯 Quick Test Procedure

1. **Open Node-RED:** http://127.0.0.1:1880
2. **Find Events flow** (or any flow)
3. **Find inject node** (blue button)
4. **Click inject button**
5. **Check debug panel** (right sidebar)
6. **Should see:** Messages flowing through
7. **Check Orion:**
   ```powershell
   curl "http://localhost:1026/v2/entities?options=keyValues"
   ```
8. **Should see:** Data in Orion (or empty array if no data yet)

---

## 📊 Success Indicators

**Everything is working if:**

✅ No red error dots  
✅ Debug panel shows messages when you click inject  
✅ Flows can send data to Orion  
✅ Orion responds to queries  
✅ Data flows: External API → Node-RED → Orion  

---

## 🚀 Next Steps After Everything Works

1. **Update API URLs** to your village's APIs
2. **Update transformation functions** to match your API format
3. **Test with your village's data**
4. **Enable backend schedulers** to auto-sync to database
5. **Check database** to see your data

---

## 💡 What Each Flow Does

- **Events Flow:** Fetches events → Sends to Orion
- **News Flow:** Fetches news → Sends to Orion
- **Parking Flow:** Fetches parking → Sends to Orion
- **POIs Flow:** Fetches POIs → Sends to Orion
- **Citizen Services Flow:** Fetches services → Sends to Orion
- **Waste Flow:** Fetches waste collection → Sends to Orion

**All flows follow the same pattern:**
1. Fetch from external API
2. Transform data
3. Send to Orion
4. Backend syncs from Orion to database

---

Need help testing a specific flow? Let me know which one!
