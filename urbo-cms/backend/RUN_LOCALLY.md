# How to Run the Backend Locally

## Prerequisites

- **Docker Desktop** must be installed and running
- **JDK 21** (if running without Docker for the Spring app)

## Step 1: Start Docker Services

The backend requires several services to be running:
- PostgreSQL (database)
- Keycloak (authentication)
- Meilisearch (search index)
- LocalStack (S3 storage)
- MongoDB (for Orion)
- Orion (FIWARE context broker)
- Kong (API gateway)
- Imgproxy (image processing)

**Start all Docker services:**

```powershell
cd urbo-cms\backend\docker
docker-compose up -d
```

This will start all required services in the background. Wait 1-2 minutes for all services to be ready, especially Keycloak which takes longer to start.

**Check if services are running:**
```powershell
docker-compose ps
```

## Step 2: Run the Spring Boot Application

You have two options:

### Option A: Using Gradle (Recommended)

```powershell
cd urbo-cms\backend
.\gradlew.bat :urbo-app:bootRun
```

Or on Linux/Mac:
```bash
cd urbo-cms/backend
./gradlew :urbo-app:bootRun
```

### Option B: Using Your IDE

1. Open the project in IntelliJ IDEA or your IDE
2. Navigate to: `urbo-app/src/main/kotlin/io/swcode/urbo/cms/app/UrboCmsApplication.kt`
3. Run the `main` method

## Step 3: Verify It's Running

The backend should start on **http://localhost:8080**

You can test it:
```powershell
curl http://localhost:8080/actuator/health
```

## Services and Ports

| Service | Port | URL |
|---------|------|-----|
| Backend API | 8080 | http://localhost:8080 |
| Keycloak | 8090 | http://localhost:8090 |
| Meilisearch | 7700 | http://localhost:7700 |
| PostgreSQL | 5432 | localhost:5432 |
| LocalStack (S3) | 4566 | http://localhost:4566 |
| MongoDB | 27017 | localhost:27017 |
| Orion | 1026 | http://localhost:1026 |
| Kong | 8000 | http://localhost:8000 |
| Imgproxy | 8082 | http://localhost:8082 |

## Default Credentials

**CMS Frontend:**
- Username: `test@test.de`
- Password: `test`

**Keycloak Admin:**
- Username: `admin`
- Password: `admin`
- URL: http://localhost:8090

## Troubleshooting

### Docker services not starting
- Make sure Docker Desktop is running
- Check if ports are already in use: `netstat -ano | findstr :8080`
- Stop conflicting services or change ports in docker-compose.yml

### Backend won't start
- Ensure all Docker services are healthy: `docker-compose ps`
- Check logs: `docker-compose logs`
- Verify PostgreSQL is ready: `docker exec urbo-backend-postgres pg_isready -U postgres`
- Check Keycloak is ready: Wait for health check to pass (can take 1-2 minutes)

### Database connection errors
- Ensure PostgreSQL container is running: `docker ps | findstr postgres`
- Check database exists: The `create-databases.sh` script should create it automatically

## Stopping Services

**Stop Docker services:**
```powershell
cd urbo-cms\backend\docker
docker-compose down
```

**Stop Spring Boot app:**
- Press `Ctrl+C` in the terminal where it's running
