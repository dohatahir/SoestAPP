# Database GUI Setup Guide

## Option 1: DBeaver (Recommended - Free & Easy)

### Installation
1. Download DBeaver Community Edition (FREE): https://dbeaver.io/download/
2. Install it (just run the installer)

### Connection Setup
1. Open DBeaver
2. Click "New Database Connection" (plug icon) or File → New → Database Connection
3. Select **PostgreSQL** from the list
4. Enter connection details:
   - **Host:** `localhost`
   - **Port:** `5432`
   - **Database:** `urbo`
   - **Username:** `postgres`
   - **Password:** `postgres`
5. Click "Test Connection" - it may ask to download PostgreSQL driver (click Download)
6. Click "Finish"

### You're Ready!
- Navigate to: `urbo` → `Schemas` → `public` → `Tables`
- Right-click any table → "View Data" to see/edit data
- Right-click any table → "Edit Table" to modify structure

---

## Option 2: pgAdmin (Official PostgreSQL Tool - Free)

### Installation
1. Download pgAdmin: https://www.pgadmin.org/download/
2. Install it

### Connection Setup
1. Open pgAdmin
2. Right-click "Servers" → "Create" → "Server"
3. General tab:
   - **Name:** `Soest City App`
4. Connection tab:
   - **Host name/address:** `localhost`
   - **Port:** `5432`
   - **Maintenance database:** `urbo`
   - **Username:** `postgres`
   - **Password:** `postgres` (check "Save password")
5. Click "Save"

### You're Ready!
- Expand: `Soest City App` → `Databases` → `urbo` → `Schemas` → `public` → `Tables`
- Right-click any table → "View/Edit Data" → "All Rows"

---

## Option 3: TablePlus (Beautiful UI - Free Trial)

### Installation
1. Download TablePlus: https://tableplus.com/
2. Install it

### Connection Setup
1. Open TablePlus
2. Click "Create a new connection"
3. Select **PostgreSQL**
4. Enter:
   - **Name:** `Soest City App`
   - **Host:** `localhost`
   - **Port:** `5432`
   - **User:** `postgres`
   - **Password:** `postgres`
   - **Database:** `urbo`
5. Click "Test" then "Connect"

---

## Quick Connection Test

Make sure your database is running:
```powershell
docker ps --filter "name=urbo-backend-postgres"
```

If not running, start it:
```powershell
cd urbo-cms/backend/docker
docker-compose up -d urbo-cms-postgres
```

---

## Tips for Data Manipulation

- **View Data:** Right-click table → View Data
- **Edit Data:** Click on any cell and modify directly (DBeaver/TablePlus)
- **Add Row:** Right-click table → Generate SQL → INSERT
- **Delete Row:** Select row(s) and press Delete key
- **Run Custom SQL:** Use the SQL editor/query window
