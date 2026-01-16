# Fix: Imported Main Flows Before Subflows

## 🔴 Problem
You imported main flows first, but they depend on subflows. This will cause errors.

## ✅ Solution: Import Subflows Now

The subflows can be imported even after the main flows. Node-RED will link them automatically.

### Step 1: Import Subflows Now

1. In Node-RED, click **Menu (☰)** → **Import**
2. Import these 5 subflows (in any order):
   - `with-orion-access-token.json`
   - `orion-char-encoder.json`
   - `to-berlin-time.json`
   - `rate-limiter.json`
   - `http-error-catching.json`

3. Click **"Deploy"** button

### Step 2: Check for Errors

After importing subflows:
1. Look for **red dots** on nodes (indicates errors)
2. Click on red nodes to see error messages
3. Errors should disappear once subflows are imported

### Step 3: If Still Errors - Redeploy

1. Click **"Deploy"** button again
2. Node-RED will re-link all dependencies

---

## 🔄 Alternative: Start Fresh (If Needed)

If you want to start completely fresh:

### Option 1: Clear Current Flows

1. In Node-RED, select all nodes (Ctrl+A)
2. Press Delete
3. Click Deploy
4. Now import in correct order:
   - Subflows first (5 files)
   - Main flows second (6 files)

### Option 2: Delete and Re-import

1. Click on each flow tab
2. Select all nodes and delete
3. Import again in correct order

---

## ✅ Quick Fix (Recommended)

**Just import the 5 subflows now:**

1. Menu → Import
2. Import these files from `node-red-flows/`:
   - `with-orion-access-token.json`
   - `orion-char-encoder.json`
   - `to-berlin-time.json`
   - `rate-limiter.json`
   - `http-error-catching.json`
3. Click Deploy
4. Check if red error dots disappear

The main flows should automatically find the subflows and work!

---

## 🧪 Test After Importing Subflows

1. Find a flow with an "inject" node
2. Click the inject button
3. Check debug panel for output
4. If you see errors, check which subflow is missing

---

## 📝 What to Look For

After importing subflows, you should see:
- ✅ No red error dots on nodes
- ✅ Subflows appear in the left palette under "subflows" section
- ✅ Main flows can reference the subflows

If you still see errors, let me know which nodes have red dots!
