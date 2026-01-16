# Fix: Node-RED Not Loading in Browser

## 🔴 Problem: Browser Shows "Site Not Responding"

Node-RED container is running, but browser can't connect.

## ✅ Quick Fixes

### Fix 1: Try Different URLs

Try these URLs in your browser:

1. **http://127.0.0.1:1880** (instead of localhost)
2. **http://localhost:1880** (standard)
3. **http://0.0.0.0:1880** (if others don't work)

### Fix 2: Check Browser Console

1. Open browser Developer Tools (F12)
2. Go to Console tab
3. Look for errors
4. Go to Network tab
5. Refresh page and check for failed requests

### Fix 3: Clear Browser Cache

1. Press `Ctrl + Shift + Delete`
2. Clear cached images and files
3. Try again

### Fix 4: Try Different Browser

- Chrome
- Firefox
- Edge
- Or use incognito/private mode

### Fix 5: Check Windows Firewall

```powershell
# Check if firewall is blocking
Get-NetFirewallRule | Where-Object {$_.DisplayName -like "*1880*"}

# Allow port 1880 (if needed)
New-NetFirewallRule -DisplayName "Node-RED" -Direction Inbound -LocalPort 1880 -Protocol TCP -Action Allow
```

### Fix 6: Restart Node-RED

```powershell
docker restart urbo-backend-node-red

# Wait 15 seconds, then try again
```

### Fix 7: Check if Port is Actually Listening

```powershell
# Test connection
Test-NetConnection -ComputerName localhost -Port 1880

# Should show TcpTestSucceeded: True
```

### Fix 8: Access via Container IP

```powershell
# Get container IP
$ip = docker inspect urbo-backend-node-red --format='{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'
Write-Host "Try: http://$ip:1880"
```

---

## 🔧 Advanced: Configure Node-RED to Bind to All Interfaces

If Node-RED is only binding to 127.0.0.1 inside container, we need to configure it:

### Option 1: Use Environment Variable

**File:** `urbo-cms/backend/docker/docker-compose.yml`

Add to node-red service:
```yaml
environment:
  - TZ=Europe/Berlin
  - NODE_OPTIONS=--max_old_space_size=512
  - NODE_RED_CREDENTIAL_SECRET=my-secret-key
```

Then restart:
```powershell
cd urbo-cms/backend/docker
docker-compose up -d node-red
```

### Option 2: Create Custom Settings File

Create `urbo-cms/backend/docker/node-red-settings.js`:

```javascript
module.exports = {
    uiHost: "0.0.0.0",
    uiPort: 1880,
    httpAdminRoot: '/',
    httpNodeRoot: '/',
    httpStatic: '/data/public',
    functionGlobalContext: {}
};
```

Then mount it in docker-compose.yml:
```yaml
volumes:
  - node-red-data:/data
  - ../../../../node-red-flows:/data/flows:ro
  - ./node-red-settings.js:/data/settings.js:ro
```

---

## 🧪 Test Connection

### From PowerShell:

```powershell
# Test 1: Port check
Test-NetConnection -ComputerName localhost -Port 1880

# Test 2: HTTP request
Invoke-WebRequest -Uri "http://localhost:1880" -UseBasicParsing

# Test 3: From container
docker exec urbo-backend-node-red curl http://localhost:1880
```

### From Browser:

1. Open Developer Tools (F12)
2. Go to Network tab
3. Try to access http://localhost:1880
4. Check what error appears

---

## 🆘 Common Issues

### Issue 1: "Connection Refused"
- **Cause:** Port not properly exposed
- **Fix:** Restart container or check docker-compose.yml

### Issue 2: "Timeout"
- **Cause:** Firewall blocking
- **Fix:** Allow port 1880 in Windows Firewall

### Issue 3: "ERR_CONNECTION_RESET"
- **Cause:** Node-RED crashed or not fully started
- **Fix:** Check logs: `docker logs urbo-backend-node-red`

### Issue 4: Blank Page
- **Cause:** JavaScript errors or CORS issues
- **Fix:** Check browser console for errors

---

## ✅ Verify Node-RED is Working

Run these commands:

```powershell
# 1. Check container is running
docker ps --filter "name=node-red"

# 2. Check logs for errors
docker logs urbo-backend-node-red --tail 20

# 3. Test from inside container
docker exec urbo-backend-node-red curl -s http://localhost:1880 | Select-String -Pattern "Node-RED"

# 4. Test port from host
Test-NetConnection -ComputerName localhost -Port 1880
```

---

## 💡 Quick Test

Try this in PowerShell:

```powershell
$response = Invoke-WebRequest -Uri "http://127.0.0.1:1880" -UseBasicParsing
Write-Host "Status: $($response.StatusCode)"
Write-Host "Content length: $($response.Content.Length)"
```

If this works, the issue is with your browser, not Node-RED!

---

## 🎯 Next Steps

1. **Try http://127.0.0.1:1880** first
2. **Check browser console** for errors
3. **Try different browser** or incognito mode
4. **Check firewall** settings
5. **Restart Node-RED** container

Let me know what you see in the browser console or what error message appears!
