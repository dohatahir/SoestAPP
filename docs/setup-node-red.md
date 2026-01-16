image.png# Setup Node-RED - Quick Guide

## 🔴 Problem: Node-RED Not Responding

Node-RED is not running because it's not in the docker-compose file.

## ✅ Solution: Add Node-RED to Docker Compose

I've already added Node-RED to `docker-compose.yml`. Now start it:

### Step 1: Start Node-RED

```powershell
cd urbo-cms/backend/docker
docker-compose up -d node-red
```

### Step 2: Wait for Node-RED to Start

```powershell
# Wait 10-15 seconds
Start-Sleep -Seconds 15

# Check status
docker ps --filter "name=node-red"
```

### Step 3: Access Node-RED UI

Open in browser: **http://localhost:1880**

You should see the Node-RED editor!

---

## 📋 Alternative: Install Node-RED Locally

If you prefer to run Node-RED locally (not in Docker):

### Option A: Using npm (Node.js required)

```powershell
# Install Node-RED globally
npm install -g --unsafe-perm node-red

# Start Node-RED
node-red
```

Then access: **http://localhost:1880**

### Option B: Using Docker (Standalone)

```powershell
docker run -it -p 1880:1880 -v node-red-data:/data --name mynodered nodered/node-red
```

---

## 🔧 Configure Node-RED

### Step 1: Import Flows

1. Open Node-RED UI: `http://localhost:1880`
2. Click **Menu (☰)** → **Import**
3. Click **"select a file to import"**
4. Navigate to `node-red-flows/` directory
5. Import these files:
   - `events.json`
   - `news.json`
   - `parking.json`
   - `pois.json`
   - `citizen-services.json`
   - `waste.json`
   - `with-orion-access-token.json` (subflow)
   - `orion-char-encoder.json` (subflow)
   - `to-berlin-time.json` (subflow)
   - `rate-limiter.json` (subflow)
   - `http-error-catching.json` (subflow)

### Step 2: Set Environment Variables

In Node-RED, go to **Menu → Settings → Environment Variables** and add:

```bash
SOEST_APP_USERNAME=your_username
SOEST_APP_PASSWORD=your_password
SOEST_APP_CLIENT_SECRET=your_secret
SC_ORION_SERVER=http://localhost:1026
ORION_AUTH_URL=http://localhost:8090/realms/orion/protocol/openid-connect/token
```

**Or** if using Kong:
```bash
SC_ORION_SERVER=http://localhost:8000/orion
```

### Step 3: Update API URLs

Edit each flow to point to your village's APIs:

- **Events flow:** Update `https://kalender-soest.de/api/kalender` to your API
- **News flow:** Update news API URLs
- **Parking flow:** Update parking API URLs
- etc.

### Step 4: Deploy

Click the **"Deploy"** button (top right) to activate flows.

---

## 🧪 Test Node-RED

### Check Node-RED is Running:

```powershell
# Check container
docker ps --filter "name=node-red"

# Test HTTP connection
curl http://localhost:1880
```

### Test Flow:

1. Open Node-RED UI
2. Find an "inject" node (usually has a button)
3. Click the button to trigger the flow
4. Check debug panel (right sidebar) for output
5. Check Orion for data:
   ```bash
   curl "http://localhost:1026/v2/entities?options=keyValues"
   ```

---

## 🆘 Troubleshooting

### Node-RED not accessible?

1. **Check if it's running:**
   ```powershell
   docker ps --filter "name=node-red"
   ```

2. **Check logs:**
   ```powershell
   docker logs urbo-backend-node-red
   ```

3. **Check port 1880:**
   ```powershell
   netstat -ano | findstr :1880
   ```

4. **Restart Node-RED:**
   ```powershell
   docker restart urbo-backend-node-red
   ```

### Flows not working?

1. **Check debug panel** in Node-RED UI
2. **Check error nodes** (red dots indicate errors)
3. **Verify environment variables** are set
4. **Check Orion is accessible** from Node-RED:
   - Test: `curl http://localhost:1026/version`

### Can't connect to Orion?

1. **Verify Orion is running:**
   ```powershell
   docker ps --filter "name=orion"
   ```

2. **Check network:**
   - Node-RED and Orion should be on same Docker network
   - Use `localhost:1026` if Node-RED is outside Docker
   - Use `orion:1026` if Node-RED is in Docker

---

## 📝 Quick Start Commands

```powershell
# Start Node-RED
cd urbo-cms/backend/docker
docker-compose up -d node-red

# Check status
docker ps --filter "name=node-red"

# View logs
docker logs urbo-backend-node-red --tail 50

# Restart if needed
docker restart urbo-backend-node-red

# Stop Node-RED
docker stop urbo-backend-node-red
```

---

## ✅ After Setup

Once Node-RED is running:

1. ✅ Access UI at `http://localhost:1880`
2. ✅ Import flows from `node-red-flows/`
3. ✅ Update API URLs for your village
4. ✅ Set environment variables
5. ✅ Deploy flows
6. ✅ Data will flow: External API → Node-RED → Orion → Backend → Database

---

## 🎯 Next Steps

1. **Start Node-RED** (see Step 1 above)
2. **Import flows** from `node-red-flows/` directory
3. **Update API URLs** to your village's APIs
4. **Deploy** and test!

Need help with a specific step? Let me know!
