# Correct Docker Service Names

## ⚠️ Common Mistake

The service name is **`urbo-cms-postgres`**, not `postgres`!

---

## ✅ Correct Service Names

From `docker-compose.yml`, the actual service names are:

- ✅ `urbo-cms-postgres` (NOT `postgres`)
- ✅ `keycloak`
- ✅ `orion`
- ✅ `mongo`
- ✅ `meilisearch`
- ✅ `localstack`
- ✅ `kong-dbless` (NOT `kong`)
- ✅ `imgproxy`
- ✅ `node-red`

---

## 🎯 Correct Commands

### Start Services (Without Backend):

```powershell
cd urbo-cms/backend/docker
docker-compose up -d urbo-cms-postgres keycloak orion mongo meilisearch localstack kong-dbless imgproxy
```

### Start All Services:

```powershell
cd urbo-cms/backend/docker
docker-compose up -d
```

### Start Specific Services:

```powershell
# Just database
docker-compose up -d urbo-cms-postgres

# Database + Keycloak
docker-compose up -d urbo-cms-postgres keycloak

# All except backend
docker-compose up -d urbo-cms-postgres keycloak orion mongo meilisearch localstack kong-dbless imgproxy node-red
```

---

## 📋 List All Service Names

To see all available service names:

```powershell
cd urbo-cms/backend/docker
docker-compose config --services
```

This will show:
```
urbo-cms-postgres
keycloak
kong-dbless
localstack
meilisearch
mongo
node-red
imgproxy
orion
```

---

## 🔍 Why the Different Names?

- **`urbo-cms-postgres`**: Named to avoid conflicts with other PostgreSQL containers
- **`kong-dbless`**: Named to indicate it's Kong without database (declarative config)

---

## ✅ Quick Reference

| What You Want | Service Name |
|---------------|--------------|
| Database | `urbo-cms-postgres` |
| Authentication | `keycloak` |
| Context Broker | `orion` |
| MongoDB | `mongo` |
| Search | `meilisearch` |
| S3 Storage | `localstack` |
| API Gateway | `kong-dbless` |
| Image Processing | `imgproxy` |
| Data Integration | `node-red` |

---

## 🚀 Quick Start for Local Backend

```powershell
# Navigate to docker directory
cd urbo-cms/backend/docker

# Start all services except backend
docker-compose up -d urbo-cms-postgres keycloak orion mongo meilisearch localstack kong-dbless imgproxy node-red

# Wait for services to be ready
Start-Sleep -Seconds 30

# Now run backend locally (from urbo-cms/backend)
cd ../..
.\gradlew.bat :urbo-app:bootRun
```

---

**Use `urbo-cms-postgres` instead of `postgres`!** ✅
