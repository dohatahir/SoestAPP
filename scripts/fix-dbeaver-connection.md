# Fix DBeaver Connection - See Your Tables!

## Problem
You're connected to the wrong database. You need to connect to the **`urbo`** database, not `postgres`.

## Solution 1: Switch Database in Current Connection (Quick Fix)

1. In DBeaver, look at your connection in the Database Navigator
2. Right-click on your connection (probably named "public@postgres")
3. Click **"Edit Connection"**
4. In the connection settings, change:
   - **Database:** Change from `postgres` to `urbo`
5. Click **"Test Connection"** then **"OK"**
6. **Refresh** the connection (right-click → Refresh) or press F5

## Solution 2: Create New Connection to `urbo` Database (Recommended)

1. Click the **"New Database Connection"** button (plug icon) or File → New → Database Connection
2. Select **PostgreSQL**
3. Enter these EXACT settings:
   - **Host:** `localhost`
   - **Port:** `5432`
   - **Database:** `urbo` ← **THIS IS THE KEY!**
   - **Username:** `postgres`
   - **Password:** `postgres`
4. Click **"Test Connection"** (download driver if needed)
5. Click **"Finish"**

## Solution 3: Navigate to urbo Database

If you see multiple databases in your connection:
1. Expand your connection in Database Navigator
2. Look for **"Databases"** folder
3. Expand it
4. Find **"urbo"** database
5. Expand **"urbo"** → **"Schemas"** → **"public"** → **"Tables"**
6. You should now see all 63 tables!

## After Connecting to `urbo` Database

You should see these tables (and more):
- `users`
- `category`
- `poi`
- `event`
- `news`
- `citizen_service`
- `parking_area`
- `waste_collection_location`
- And 55+ more tables!

## Quick Test Query

Once connected to `urbo`, try this in SQL Editor:
```sql
SELECT * FROM users;
```

Or right-click on `users` table → **"View Data"**
