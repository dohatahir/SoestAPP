# Running Backend Locally vs Docker

## ✅ Yes, You Can Run Backend Locally!

You have **two options**:

1. **Run backend locally** (outside Docker) - connects to Docker PostgreSQL
2. **Run everything in Docker** (current setup)

Both work! The database is in Docker, but the backend can run locally.

---

## 🎯 Option 1: Run Backend Locally (Recommended for Development)

### Advantages:
- ✅ Faster startup
- ✅ Easier debugging
- ✅ Hot reload for code changes
- ✅ Better IDE integration
- ✅ Can see logs directly in console

### How It Works:

```
┌─────────────────┐
│  Backend        │  Running locally (your machine)
│  (Spring Boot)  │  Port 8080
└────────┬────────┘
         │
         │ JDBC Connection
         │ jdbc:postgresql://localhost:5432/urbo
         ▼
┌─────────────────┐
│  PostgreSQL     │  Running in Docker
│  (Database)     │  Port 5432
└─────────────────┘
```

The backend connects to PostgreSQL via `localhost:5432` - Docker exposes this port to your host machine.

---

## 📋 Step-by-Step: Run Backend Locally

### Step 1: Make Sure Docker Services Are Running

```powershell
# Start only the services you need (not backend)
cd urbo-cms/backend/docker
docker-compose up -d postgres keycloak orion mongo
```

**Don't start the backend container** - you'll run it locally instead.

### Step 2: Check Database Connection

The `application-local.properties` already has the correct connection:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/urbo
spring.datasource.username=postgres
spring.datasource.password=postgres
```

This connects to Docker PostgreSQL from your local machine! ✅

### Step 3: Check Other Services

Make sure these services are accessible from localhost:

- **PostgreSQL:** `localhost:5432` ✅ (exposed by Docker)
- **Keycloak:** `localhost:8090` ✅ (exposed by Docker)
- **Orion:** `localhost:1026` ✅ (exposed by Docker)
- **MongoDB:** `localhost:27017` ✅ (exposed by Docker)

### Step 4: Run Backend Locally

#### Option A: Using IDE (IntelliJ IDEA / VS Code)

1. **Open the backend project:**
   - `urbo-cms/backend/urbo-core` (main module)

2. **Run the main class:**
   - Find: `UrboCmsApplication.kt` or similar
   - Right-click → Run

3. **Or use Spring Boot run configuration:**
   - Profile: `local`
   - Main class: `io.swcode.urbo.cms.UrboCmsApplication`

#### Option B: Using Gradle

```powershell
cd urbo-cms/backend/urbo-core
./gradlew bootRun --args='--spring.profiles.active=local'
```

Or on Windows:
```powershell
cd urbo-cms/backend/urbo-core
.\gradlew.bat bootRun --args='--spring.profiles.active=local'
```

#### Option C: Using Maven (if using Maven)

```powershell
cd urbo-cms/backend
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

### Step 5: Verify It's Running

```powershell
# Check if backend is running
Invoke-WebRequest -Uri "http://localhost:8080/actuator/health" -UseBasicParsing

# Should return: {"status":"UP"}
```

### Step 6: Access the App

- **Backend API:** http://localhost:8080
- **Swagger UI:** http://localhost:8080/swagger-ui
- **Health Check:** http://localhost:8080/actuator/health

---

## 🎯 Option 2: Run Everything in Docker (Current Setup)

### Advantages:
- ✅ Consistent environment
- ✅ Easy to start/stop everything
- ✅ No local setup needed
- ✅ Production-like environment

### How It Works:

```powershell
cd urbo-cms/backend/docker
docker-compose up -d
```

Everything runs in Docker containers.

---

## 🔍 Configuration Comparison

### Local Backend (Connects to Docker Services):

**File:** `application-local.properties`
```properties
# Database (Docker PostgreSQL)
spring.datasource.url=jdbc:postgresql://localhost:5432/urbo

# Keycloak (Docker)
app.keycloak.issuer-uri=http://localhost:8090/realms/swcode

# Orion (Docker)
orion.api.url=http://localhost:8000/orion/v2/entities?options=keyValues
```

**Note:** All services are in Docker, but backend runs locally and connects via `localhost` ports.

### Docker Backend (Everything in Docker):

Uses service names instead:
```properties
# Database (Docker service name)
spring.datasource.url=jdbc:postgresql://urbo-cms-postgres:5432/urbo

# Keycloak (Docker service name)
app.keycloak.issuer-uri=http://urbo-backend-keycloak:8080/realms/swcode
```

---

## 🧪 Testing: Can You See Database Data?

### Yes! Both Ways Work:

1. **Local Backend:**
   - Backend runs on your machine
   - Connects to Docker PostgreSQL via `localhost:5432`
   - Can see all database data ✅

2. **Docker Backend:**
   - Backend runs in Docker
   - Connects to Docker PostgreSQL via service name
   - Can see all database data ✅

**The database is the same in both cases!** It's the same PostgreSQL container.

---

## 📊 Which Should You Use?

### Use Local Backend When:
- ✅ Developing/debugging
- ✅ Making code changes
- ✅ Need faster iteration
- ✅ Want IDE integration

### Use Docker Backend When:
- ✅ Testing production setup
- ✅ Want everything containerized
- ✅ Don't need to change code
- ✅ Easy deployment

---

## 🔧 Troubleshooting

### Issue: Can't Connect to Database

**Check:**
```powershell
# Is PostgreSQL running?
docker ps --filter "name=postgres"

# Can you connect?
docker exec urbo-backend-postgres psql -U postgres -d urbo -c "SELECT 1;"
```

**Fix:** Make sure PostgreSQL container is running and port 5432 is exposed.

### Issue: Port Already in Use

**Error:** `Port 8080 is already in use`

**Fix:**
```powershell
# Stop Docker backend
docker stop urbo-backend-spring

# Or change local backend port
# In application-local.properties:
server.port=8081
```

### Issue: Keycloak Connection Failed

**Check:**
```powershell
# Is Keycloak running?
docker ps --filter "name=keycloak"

# Can you access it?
Invoke-WebRequest -Uri "http://localhost:8090/realms/swcode/.well-known/openid-configuration" -UseBasicParsing
```

---

## ✅ Quick Start: Run Backend Locally

```powershell
# 1. Start Docker services (except backend)
cd urbo-cms/backend/docker
docker-compose up -d postgres keycloak orion mongo

# 2. Wait for services to be ready
Start-Sleep -Seconds 10

# 3. Run backend locally
cd ../../urbo-core
.\gradlew.bat bootRun --args='--spring.profiles.active=local'

# 4. Backend should start on http://localhost:8080
```

---

## 📋 Summary

**Yes, you can run backend locally!**

- ✅ Backend runs on your machine
- ✅ Connects to Docker PostgreSQL via `localhost:5432`
- ✅ Can see all database data
- ✅ Faster development cycle
- ✅ Better debugging experience

**Docker is only necessary for:**
- PostgreSQL database
- Keycloak
- Orion
- MongoDB
- Other services

**Backend can run locally and connect to Docker services!** 🎉

---

## 🎯 Recommended Setup

**For Development:**
- ✅ Run backend locally
- ✅ Keep services in Docker
- ✅ Best of both worlds!

**For Production/Testing:**
- ✅ Run everything in Docker
- ✅ Consistent environment

**You have the flexibility to choose!** 🚀
