# What to Do Next - Node-RED Setup Complete! 🎉

## ✅ What You've Accomplished

- ✅ Node-RED is running and configured
- ✅ All flows imported and working
- ✅ Environment variables set correctly
- ✅ Connection to Orion working (`statusCode: 204`)
- ✅ Connection to Keycloak working
- ✅ All errors fixed!

---

## 🎯 Next Steps

### Step 1: Verify Data Flow End-to-End

Test that data flows from external APIs → Node-RED → Orion → Backend → Database

#### 1.1 Test Node-RED Flows

1. **Open Node-RED:** http://127.0.0.1:1880
2. **Go to each flow tab:**
   - Events
   - News
   - POIs
   - Citizen Services
   - Parking (if enabled)
3. **Click the inject node** (blue button) in each flow
4. **Check debug panel:**
   - Should see `statusCode: 204` (success)
   - Should see data being sent

#### 1.2 Verify Data in Orion

```powershell
# Check if entities are in Orion
Invoke-WebRequest -Uri "http://localhost:1026/v2/entities?options=keyValues&limit=10" -UseBasicParsing | Select-Object -ExpandProperty Content
```

Should return JSON with entities.

#### 1.3 Verify Backend Scheduler

The backend has schedulers that fetch from Orion and save to PostgreSQL. Check if they're running:

```powershell
# Check backend logs for scheduler activity
docker logs urbo-backend-spring --tail 50 | Select-String -Pattern "scheduler|orion|sync"
```

---

### Step 2: Update API URLs for Your Village

Your flows are currently pointing to Soest's APIs. Update them for your village:

#### 2.1 Events Flow

1. **Find "GET Veranstaltungen"** HTTP request node
2. **Update URL** to your village's events API
3. **Update transformation function** if data format is different

#### 2.2 News Flow

1. **Find news HTTP request nodes:**
   - "Kreis Soest News"
   - "GET Kulturbüro"
   - "GET Klinikumstadt"
   - "GET Soest News V2"
   - "SO IST SOEST"
2. **Update each URL** to your village's news sources
3. **Update transformation functions** if needed

#### 2.3 Other Flows

- **POIs:** Update POI API URL
- **Citizen Services:** Update citizen services API URL
- **Parking:** Update parking API URL (or disable if not needed)

---

### Step 3: Configure Scheduled Runs

Node-RED flows can run on a schedule. Check if inject nodes are configured with timers:

1. **Find inject nodes** in each flow
2. **Check if they have schedules:**
   - Right-click inject node
   - Check "Repeat" settings
   - Set to run every X minutes/hours

**Recommended schedules:**
- Events: Every 30 minutes
- News: Every 1 hour
- POIs: Once per day
- Citizen Services: Every 1 hour

---

### Step 4: Verify Backend Integration

#### 4.1 Check Scheduler Configuration

Check `application.properties` files for scheduler settings:

```powershell
# Check scheduler is enabled
Select-String -Path "urbo-cms/backend/urbo-core/src/main/resources/application*.properties" -Pattern "scheduler.*enabled"
```

#### 4.2 Verify Database Population

```powershell
# Connect to database and check if data is being saved
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM events;"
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM news;"
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT COUNT(*) FROM pois;"
```

---

### Step 5: Set Up Monitoring

#### 5.1 Check Node-RED Dashboard (if available)

Some Node-RED setups have a dashboard. Check if you have dashboard nodes installed.

#### 5.2 Monitor Logs

```powershell
# Monitor Node-RED logs
docker logs -f urbo-backend-node-red

# Monitor backend logs
docker logs -f urbo-backend-spring

# Monitor Orion logs
docker logs -f urbo-backend-orion
```

#### 5.3 Set Up Alerts (Optional)

Configure alerts for:
- Node-RED flow failures
- Orion connection issues
- Backend scheduler failures

---

### Step 6: Test Complete Workflow

#### 6.1 Manual Test

1. **Trigger a flow manually** in Node-RED
2. **Check Orion** - data should appear
3. **Wait for scheduler** (or trigger manually)
4. **Check database** - data should be saved

#### 6.2 Automated Test

1. **Let flows run on schedule**
2. **Monitor for 24 hours**
3. **Verify data is being collected and stored**

---

## 📋 Quick Checklist

- [ ] Test all Node-RED flows manually
- [ ] Verify data appears in Orion
- [ ] Update API URLs for your village
- [ ] Configure scheduled runs
- [ ] Verify backend scheduler is running
- [ ] Check database has data
- [ ] Set up monitoring/logging
- [ ] Test complete workflow end-to-end

---

## 🎯 Priority Actions

### High Priority (Do First):

1. **Update API URLs** - Point flows to your village's data sources
2. **Test data flow** - Verify data reaches Orion and database
3. **Configure schedules** - Set up automatic data collection

### Medium Priority:

4. **Monitor logs** - Ensure everything runs smoothly
5. **Verify transformations** - Make sure data format matches your APIs
6. **Test error handling** - What happens if APIs are down?

### Low Priority (Later):

7. **Optimize performance** - Fine-tune schedules and batch sizes
8. **Add more data sources** - Expand to other data types
9. **Set up alerts** - Get notified of issues

---

## 💡 Recommended Next Steps

### Today:
1. ✅ Verify Node-RED is working (DONE!)
2. 🔄 Update one flow's API URL (Events or News)
3. 🔄 Test that flow end-to-end
4. 🔄 Verify data in database

### This Week:
5. Update all flow API URLs
6. Configure scheduled runs
7. Monitor for issues
8. Verify all data types are working

### Next Week:
9. Fine-tune schedules
10. Add error handling
11. Set up monitoring
12. Document your setup

---

## 🚀 Quick Start: Test One Flow

**Right now, test the Events flow:**

1. **Open Node-RED:** http://127.0.0.1:1880
2. **Go to "Soest App - Events" tab**
3. **Click the inject node** (blue button)
4. **Check debug panel** - should see `statusCode: 204`
5. **Check Orion:**
   ```powershell
   Invoke-WebRequest -Uri "http://localhost:1026/v2/entities?type=Event&options=keyValues&limit=5" -UseBasicParsing
   ```
6. **Check database:**
   ```powershell
   docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT id, title FROM events LIMIT 5;"
   ```

If all three steps work, your complete data pipeline is functioning! 🎉

---

## 📚 Helpful Documentation

- `docs/add-new-village-guide.md` - How to add data for new village
- `docs/node-red-data-flow-guide.md` - How data flows through the system
- `docs/database-population-guide.md` - How database gets populated

---

**You're ready to start collecting data for your village!** 🎉
