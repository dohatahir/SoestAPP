# How to Delete Flows in Node-RED

## 🗑️ Method 1: Delete All Nodes (Easiest)

### Step 1: Select All
1. Click anywhere on the flow canvas (empty area)
2. Press **Ctrl + A** (or Cmd + A on Mac)
   - This selects ALL nodes in the current flow

### Step 2: Delete
1. Press **Delete** key (or right-click → Delete)
2. All selected nodes will be deleted

### Step 3: Delete Other Flows
1. Click on other flow tabs (Flow 2, Flow 3, etc.)
2. Repeat: **Ctrl + A** → **Delete**

### Step 4: Deploy
1. Click **"Deploy"** button (top right)
2. Changes are saved

---

## 🗑️ Method 2: Delete Individual Nodes

1. **Click on a node** to select it
2. Press **Delete** key
3. Or **right-click** → **Delete**

---

## 🗑️ Method 3: Delete Entire Flow Tab

1. **Right-click** on the flow tab (e.g., "Flow 1")
2. Select **"Delete"**
3. Confirm deletion
4. Click **"Deploy"**

---

## 🗑️ Method 4: Clear Everything (Nuclear Option)

### Option A: Delete All Flows via Menu
1. Click **Menu (☰)** → **Import**
2. Click **"Clear workspace"** (if available)
3. Or manually delete all flows

### Option B: Reset Node-RED (Complete Reset)
1. Stop Node-RED container:
   ```powershell
   docker stop urbo-backend-node-red
   ```
2. Delete Node-RED data volume:
   ```powershell
   docker volume rm docker_node-red-data
   ```
3. Start Node-RED again:
   ```powershell
   docker start urbo-backend-node-red
   ```
4. **WARNING:** This deletes ALL flows and settings!

---

## ✅ Recommended: Start Fresh

### Step 1: Delete Current Flows
1. Click on each flow tab
2. Press **Ctrl + A** (select all)
3. Press **Delete**
4. Repeat for all flows

### Step 2: Delete Flow Tabs
1. Right-click on each flow tab
2. Select **"Delete"**

### Step 3: Deploy
1. Click **"Deploy"** button
2. Workspace is now empty

### Step 4: Import in Correct Order
1. Import **subflows first** (5 files)
2. Then import **main flows** (6 files)
3. Click **"Deploy"**

---

## 🎯 Quick Steps to Start Fresh

1. **Select all:** Click canvas → **Ctrl + A**
2. **Delete:** Press **Delete** key
3. **Delete tabs:** Right-click each tab → Delete
4. **Deploy:** Click Deploy button
5. **Import subflows:** Menu → Import → Select 5 subflow files
6. **Deploy:** Click Deploy
7. **Import main flows:** Menu → Import → Select 6 main flow files
8. **Deploy:** Click Deploy

---

## 📝 Visual Guide

### To Delete Nodes:
```
1. Click on flow canvas (empty area)
2. Press Ctrl + A  ← Selects all nodes
3. Press Delete     ← Deletes all selected
4. Click Deploy     ← Saves changes
```

### To Delete Flow Tab:
```
1. Right-click on "Flow 1" tab
2. Click "Delete"
3. Confirm
4. Click Deploy
```

---

## ⚠️ Important Notes

- **Deploy button:** Always click Deploy after making changes!
- **Undo:** Press **Ctrl + Z** to undo (before deploying)
- **Backup:** Before deleting, you can export flows:
  - Menu → Export → Select flows → Download

---

## 🔄 After Deleting - Import Correctly

1. **First:** Import 5 subflows
2. **Then:** Import 6 main flows
3. **Finally:** Click Deploy

This ensures all dependencies are resolved!
