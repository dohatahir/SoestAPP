# How to Find "Fetch Orion Entities" Node

## 📍 Step-by-Step Guide

### Step 1: Open Node-RED

1. Open your browser
2. Go to: **http://127.0.0.1:1880** (or http://localhost:1880)
3. You should see the Node-RED editor

---

### Step 2: Find the Events Flow Tab

1. Look at the **top of the screen** - you'll see tabs for different flows
2. Find the tab named **"Soest App - Events"** (or just "Events")
3. **Click on that tab** to open the Events flow

---

### Step 3: Look for the Node

The "Fetch Orion Entities" node is in the **middle section** of the flow:

1. **Look for a section with orange/yellow background** - this is the "Compare data and flag deleted events" group
2. In that section, you'll see:
   - A function node called **"Set Initial Params"** (on the left)
   - An HTTP request node called **"Fetch Orion Entities"** (in the middle)
   - Other nodes connected to it

---

### Step 4: Identify the Node

The **"Fetch Orion Entities"** node:
- Is an **HTTP request node** (looks like a small box with rounded corners)
- Has the text **"Fetch Orion Entities"** written on it
- Is connected to "Set Initial Params" on the left
- May have a **red error dot** on it (if it's currently failing)
- Is usually in the **orange/yellow colored group**

---

## 🔍 Visual Guide

### Flow Structure:

```
[Inject] → [POST] → [With Orion Access Token] → [GET Veranstaltungen]
                                                      ↓
                                              [Transform to Entities]
                                                      ↓
┌─────────────────────────────────────────────────────────────┐
│ "Compare data and flag deleted events" (Orange Group)        │
│                                                               │
│  [Set Initial Params] → [Fetch Orion Entities] → [function 3] │
│                              ↑                                │
│                         THIS IS IT!                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Quick Method: Search for It

### Option 1: Use Node-RED Search

1. In Node-RED, press **Ctrl+F** (or Cmd+F on Mac)
2. Type: **"Fetch Orion Entities"**
3. Node-RED will highlight the node
4. Click on it to select it

### Option 2: Look for Error Indicator

1. Look for nodes with a **red dot** or **red error indicator**
2. The "Fetch Orion Entities" node likely has an error (EPROTO)
3. Click on the node with the red error

---

## 📋 What the Node Looks Like

**"Fetch Orion Entities"** is:
- **Type:** HTTP request node
- **Shape:** Small rectangular box
- **Color:** Usually white/light gray background
- **Text:** "Fetch Orion Entities" written on it
- **Location:** In the orange/yellow group, between "Set Initial Params" and "function 3"
- **Status:** May have red error indicator

---

## 🖱️ How to Open It

Once you find it:

1. **Double-click** on the "Fetch Orion Entities" node
2. A configuration dialog will open
3. You'll see fields like:
   - **Name:** Fetch Orion Entities
   - **Method:** GET
   - **URL:** (this is what you need to change)
   - **TLS:** (this should be set to "None")

---

## 💡 Tips

### If You Can't Find It:

1. **Scroll around** - the flow might be large
2. **Look for the orange/yellow colored section** - that's where it is
3. **Search for "Fetch"** - use Ctrl+F to search
4. **Look for nodes with errors** - it likely has a red error indicator

### If the Flow is Too Large:

1. Use the **zoom controls** (bottom right or top right)
2. **Zoom out** to see the whole flow
3. **Look for the orange section**
4. **Zoom in** to see the nodes clearly

---

## ✅ Checklist

- [ ] Opened Node-RED in browser
- [ ] Clicked on "Soest App - Events" tab
- [ ] Found the orange/yellow colored section
- [ ] Located "Fetch Orion Entities" node
- [ ] Double-clicked it to open configuration

---

## 🎯 After Finding It

Once you find and open the node:

1. **Change the URL** from:
   ```
   https://apim.5fswf.beispiel-stadt.de/gateway/fiware/ngsi/v2/entities?...
   ```
   To:
   ```
   http://host.docker.internal:1026/v2/entities?limit={{limit}}&offset={{offset}}&options=keyValues&options=count
   ```

2. **Set TLS to "None"**

3. **Click "Done"**

4. **Click "Deploy"** (top right button)

---

**That's it! The node should be in the orange section of your Events flow!** 🎯
