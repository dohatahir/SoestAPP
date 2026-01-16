# How to Set FTP Environment Variables in Node-RED

## 📋 Required FTP Environment Variables

The parking flow needs these environment variables to download and process `pls.xml`:

### For Downloading pls.xml:
1. **`FTP_CLIENT_URL`** - FTP server address
2. **`FTP_CLIENT_USERNAME`** - FTP username
3. **`FTP_CLIENT_PASSWORD`** - FTP password

### For Uploading Parking History (if used):
4. **`PARKING_HISTORY_FTP_HOST`** - FTP host for uploads
5. **`PARKING_HISTORY_FTP_USERNAME`** - FTP username for uploads
6. **`PARKING_HISTORY_FTP_PASSWORD`** - FTP password for uploads

---

## ✅ Step-by-Step: Add FTP Environment Variables

### Step 1: Open Node-RED Environment Variables

1. Open Node-RED: http://127.0.0.1:1880
2. Click **Menu (☰)** in top-right
3. Select **Settings**
4. Click **Environment Variables**

---

### Step 2: Add FTP Variables

Click **"Add environment variable"** for each one:

#### Variable 1: FTP_CLIENT_URL
- **Name:** `FTP_CLIENT_URL`
- **Value:** Your FTP server address
  - Example: `ftp.example.com`
  - Example: `192.168.1.100`
  - Example: `parking-data.city.gov`

#### Variable 2: FTP_CLIENT_USERNAME
- **Name:** `FTP_CLIENT_USERNAME`
- **Value:** Your FTP username
  - Example: `parking_user`
  - Example: `admin`

#### Variable 3: FTP_CLIENT_PASSWORD
- **Name:** `FTP_CLIENT_PASSWORD`
- **Value:** Your FTP password
  - Example: `your_password_here`

#### Variable 4: PARKING_HISTORY_FTP_HOST (Optional)
- **Name:** `PARKING_HISTORY_FTP_HOST`
- **Value:** FTP host for uploading parking history
  - Example: `ftp.example.com`
  - Can be same as `FTP_CLIENT_URL` if using same server

#### Variable 5: PARKING_HISTORY_FTP_USERNAME (Optional)
- **Name:** `PARKING_HISTORY_FTP_USERNAME`
- **Value:** FTP username for uploads

#### Variable 6: PARKING_HISTORY_FTP_PASSWORD (Optional)
- **Name:** `PARKING_HISTORY_FTP_PASSWORD`
- **Value:** FTP password for uploads

---

### Step 3: Save and Restart

1. After adding all variables, click **"Update"**
2. Wait for Node-RED to restart (about 10-30 seconds)
3. Click **"Deploy"** button (top-right)

---

## 📝 Example Configuration

If your FTP server is:
- **Host:** `ftp.parking-soest.de`
- **Username:** `parking_user`
- **Password:** `secure_password_123`

Then set:
```
FTP_CLIENT_URL=ftp.parking-soest.de
FTP_CLIENT_USERNAME=parking_user
FTP_CLIENT_PASSWORD=secure_password_123
```

---

## 🔍 How to Find Your FTP Details

### If You Have FTP Server:
- Ask your IT/admin for:
  - FTP server address/hostname
  - Username
  - Password
  - Port (usually 21, but may vary)

### If You Don't Have FTP Server:
- **Disable the parking flow instead** (easier option)
- Right-click parking flow tab → **Disable**

---

## 🧪 Test FTP Connection

After setting variables:

1. **Click inject node** in parking flow
2. **Check debug panel**
3. **Should see:**
   - ✅ Successful FTP connection
   - ✅ File downloaded
   - ✅ No "ENOENT" errors

4. **If you see errors:**
   - Check FTP server address is correct
   - Check username/password are correct
   - Check FTP server is accessible from your network
   - Check firewall allows FTP connections

---

## ⚠️ Common Issues

### Issue 1: "ECONNREFUSED"
**Problem:** Cannot connect to FTP server
**Fix:**
- Check FTP server address is correct
- Check FTP server is running
- Check firewall/network allows FTP

### Issue 2: "Authentication Failed"
**Problem:** Wrong username/password
**Fix:**
- Double-check username and password
- Make sure no extra spaces
- Check if password has special characters that need escaping

### Issue 3: "File Not Found"
**Problem:** `pls.xml` doesn't exist on FTP server
**Fix:**
- Check if file exists on FTP server
- Check file path is correct
- Contact FTP server admin

---

## 🔒 Security Note

**Important:** FTP passwords are stored in Node-RED environment variables. They are:
- ✅ Encrypted in Node-RED storage
- ⚠️ Visible in Node-RED UI (if you have access)
- ⚠️ Not encrypted in transit (FTP is not secure)

**For better security:**
- Use SFTP/FTPS if possible
- Restrict access to Node-RED UI
- Use strong passwords

---

## 📋 Quick Checklist

- [ ] Get FTP server details (host, username, password)
- [ ] Open Node-RED → Settings → Environment Variables
- [ ] Add `FTP_CLIENT_URL`
- [ ] Add `FTP_CLIENT_USERNAME`
- [ ] Add `FTP_CLIENT_PASSWORD`
- [ ] (Optional) Add `PARKING_HISTORY_FTP_HOST`
- [ ] (Optional) Add `PARKING_HISTORY_FTP_USERNAME`
- [ ] (Optional) Add `PARKING_HISTORY_FTP_PASSWORD`
- [ ] Click "Update"
- [ ] Wait for restart
- [ ] Click "Deploy"
- [ ] Test parking flow

---

## 💡 Don't Have FTP Server?

**No problem!** Just disable the parking flow:

1. Find **parking flow** tab
2. Right-click on tab
3. Select **"Disable"**
4. Click **"Deploy"**

This will stop the `pls.xml` errors from appearing.

---

## ✅ After Setting Variables

The parking flow will:
1. Connect to FTP server
2. Download `pls.xml` file
3. Read and parse the file
4. Process parking data
5. Send to Orion Context Broker

All without errors! 🎉
