# Backend Docker Setup - Complete Fix Documentation

## Overview
This document details all the fixes applied to make the backend runnable with Docker without requiring a GitHub token.

## Problem Summary
The project initially had dependencies on private GitHub Maven repositories (`io.swcode.urbo.build.logic.*` plugins) that required a GitHub token. Additionally, Kotlin classes used with Spring annotations needed to be `open` for Spring's proxying mechanism to work.

---

## Part 1: Removing GitHub Token Dependency

### 1.1 Removed Private GitHub Repository from Settings
**File:** `settings.gradle.kts`
- **Change:** Removed the private GitHub Maven repository from `pluginManagement.repositories`
- **Reason:** Eliminates the need for a GitHub token to build the project

### 1.2 Replaced Custom Gradle Plugins with Standard Plugins

#### Root Build File (`build.gradle.kts`)
**Changes:**
- Replaced `id("io.swcode.urbo.build.logic.root-project")` with standard plugins:
  - `kotlin("jvm")`
  - `id("org.springframework.boot")`
  - `id("io.spring.dependency-management")`
- Added common configuration for all projects (group, version, repositories)
- Added Kotlin compilation configuration using the new `compilerOptions` API
- Added logic to disable `bootJar` for library modules (only `urbo-app` generates executable JAR)

#### Application Module (`urbo-app/build.gradle.kts`)
- Replaced `id("io.swcode.urbo.build.logic.application")` with:
  - `alias(libs.plugins.kotlin.jvm)`
  - `id("org.springframework.boot")`
  - `id("io.spring.dependency-management")`

#### Library Modules (e.g., `urbo-core/build.gradle.kts`)
- Replaced `id("io.swcode.urbo.build.logic.spring-boot-library")` and `id("io.swcode.urbo.build.logic.java-artifact")` with:
  - `alias(libs.plugins.kotlin.jvm)`
  - `id("org.springframework.boot")`
  - `id("io.spring.dependency-management")`
  - `id("java-test-fixtures")` (where needed)

#### Platform Module (`urbo-platform/build.gradle.kts`)
- Replaced `id("io.swcode.urbo.build.logic.artifact")` with:
  - `java-platform`
  - `maven-publish`
- Moved dependency configuration out of `rootProject.afterEvaluate` to avoid evaluation timing issues

#### Catalog Module (`urbo-catalog/build.gradle.kts`)
- Replaced `id("io.swcode.urbo.build.logic.artifact")` with:
  - `version-catalog`
  - `maven-publish`
- Moved catalog configuration out of `rootProject.afterEvaluate`

### 1.3 Added Kotlin JVM Plugin to Version Catalog
**File:** `gradle/libs.versions.toml`
- Added `kotlin-jvm` plugin definition for consistent plugin usage

---

## Part 2: Fixing Spring Configuration Classes (Kotlin `open` Modifier)

### Problem
In Kotlin, classes and methods are `final` by default. Spring Framework requires classes and methods to be non-final when:
- Using `@Configuration` classes (Spring creates proxies)
- Using `@Bean` methods (Spring needs to proxy them)
- Using `@Transactional` at class level (Spring creates transactional proxies)
- Using `@Service` with `@Transactional` (Spring creates proxies)

### 2.1 Configuration Classes Fixed

All `@Configuration` classes and their `@Bean` methods were made `open`:

1. **BrightSkyHttpClientConfig** (`urbo-weather-client`)
   - Class: `open class BrightSkyHttpClientConfig`
   - All `@Bean` methods: `open fun ...`

2. **BrightSkyWeatherConfiguration** (`urbo-weather-client`)
   - Class: `open class BrightSkyWeatherConfiguration`

3. **WeatherCacheConfig** (`urbo-weather-client`)
   - Class: `open class WeatherCacheConfig`
   - `@Bean` method: `open fun cacheManager()`

4. **ImageProcessingConfig** (`urbo-image-processing-client`)
   - Class: `open class ImageProcessingConfig`
   - `@Bean` method: `open fun okHttpClient()`

5. **SecurityConfiguration** (`urbo-web`)
   - Class: `open class SecurityConfiguration`
   - `@Bean` methods: `open fun corsConfigurationSource()`, `open fun securityFilterChain()`

6. **UrboWebConfig** (`urbo-web`)
   - Class: `open class UrboWebConfig`

7. **WeatherConfiguration** (`urbo-weather`)
   - Class: `open class WeatherConfiguration`

8. **UserManagementConfig** (`urbo-user-management`)
   - Class: `open class UserManagementConfig`
   - `@Bean` method: `open fun jsonMapper()`

9. **SteleConfiguration** (`urbo-stele`)
   - Class: `open class SteleConfiguration`

10. **SteleSearchIndexConfigurer** (`urbo-stele`)
    - Class: `open class SteleSearchIndexConfigurer`
    - `@Bean` method: `open fun steleSearchIndexConfig()`

11. **MeiliSearchConfig** (`urbo-search-meilisearch`)
    - Class: `open class MeiliSearchConfig`
    - `@Bean` method: `open fun client()`

12. **S3Configuration** (`urbo-s3`)
    - Class: `open class S3Configuration`
    - All `@Bean` methods: `open fun s3Client()`, `open fun s3AsyncClient()`, `open fun s3Presigner()`, `open fun s3TransferManager()`

13. **QueueConfiguration** (`urbo-queue`)
    - Class: `open class QueueConfiguration`
    - All `@Bean` methods: `open fun databaseAccessLayer()`, `open fun queueShard()`, `open fun shardingQueueProducer()`, `open fun queueConfig()`

14. **NotificationSubscriptionConfig** (`urbo-notification-subscription`)
    - Class: `open class NotificationSubscriptionConfig`

15. **SendinblueNotificationConfig** (`urbo-notification-sendinblue`)
    - Class: `open class SendinblueNotificationConfig`

16. **LegalConfiguration** (`urbo-legal`)
    - Class: `open class LegalConfiguration`

17. **KeycloakAdapterConfiguration** (`urbo-keycloak-adapter`)
    - Class: `open class KeycloakAdapterConfiguration`

18. **HypertegrityConfig** (`urbo-hypertegrity`)
    - Class: `open class HypertegrityConfig`

19. **AdapterConfig** (`urbo-hypertegrity-adapter`)
    - Class: `open class AdapterConfig`

20. **UrboFlywayConfiguration** (`urbo-flyway`)
    - Class: `open class UrboFlywayConfiguration`
    - `@Bean` method: `open fun flywayMigrationStrategy()`

21. **SearchIndexConfigurer** (`urbo-core`)
    - Class: `open class SearchIndexConfigurer`
    - `@Bean` method: `open fun searchIndexedConfig()`

22. **ShedLockConfiguration** (`urbo-core`)
    - Class: `open class ShedLockConfiguration`
    - `@Bean` method: `open fun lockProvider()`

23. **AdapterConfiguration** (`urbo-core`)
    - Class: `open class AdapterConfiguration`
    - All `@Bean` methods: `open fun eventAdapter()`, `open fun citizenAdapter()`, `open fun newsAdapter()`, `open fun parkingAdapter()`, `open fun poiAdapter()`, `open fun wasteAdapter()`

24. **BlazeConfiguration** (`urbo-core`)
    - Class: `open class BlazeConfiguration`
    - `@Bean` method: `open fun criteriaBuilderFactory()`

25. **CommandConfiguration** (`urbo-command`)
    - Class: `open class CommandConfiguration`

### 2.2 Service Classes with @Transactional Fixed

All service classes with class-level `@Transactional` were made `open`:

1. **CategoryService** (`urbo-core`)
   - `open class CategoryService`

2. **SteleConfigurationService** (`urbo-stele`)
   - `open class SteleConfigurationService`

3. **SlideFolderService** (`urbo-stele`)
   - `open class SlideFolderService`

4. **SteleService** (`urbo-stele`)
   - `open class SteleService`

5. **NotificationOptOutService** (`urbo-notification-subscription`)
   - `open class NotificationOptOutService`

6. **LegalPageService** (`urbo-legal`)
   - `open class LegalPageService`

7. **ParkingService** (`urbo-core`)
   - `open class ParkingService`

8. **TagService** (`urbo-core`)
   - `open class TagService`

9. **CitizenServiceService** (`urbo-core`)
   - `open class CitizenServiceService`

10. **FeedbackController** (`urbo-core`)
    - `open class FeedbackController` (has `@Transactional` at class level)

---

## Part 3: Docker Configuration Fixes

### 3.1 Dockerfile Syntax Fix
**File:** `docker/spring/Dockerfile`
- **Change:** Fixed `FROM` casing from `as build` to `AS build`
- **Reason:** Docker best practices require consistent casing

### 3.2 Keycloak Health Check Fix
**File:** `docker/docker-compose.yml`
- **Change:** Updated Keycloak health check from `curl` command to `nc -z localhost 8080`
- **Reason:** `curl` is not available in the Keycloak container, but `nc` (netcat) is available
- **Before:** `CMD curl -f http://localhost:8080/health || exit 1`
- **After:** `CMD-SHELL nc -z localhost 8080 || exit 1`

### 3.3 Added Kong API Gateway Service
**File:** `docker/docker-compose.yml`
- **Change:** Added Kong service in dbless mode for API gateway functionality
- **Reason:** Spring application requires Kong to proxy requests to Orion with Keycloak authentication
- **Configuration:** Uses `kong.yml` declarative configuration file
- **Ports:** 8000 (proxy), 8443 (proxy SSL), 8001 (admin API)
- **Dependencies:** Waits for Keycloak and Orion to be healthy before starting

### 3.4 Added MongoDB Service
**File:** `docker/docker-compose.yml`
- **Change:** Added MongoDB service for Orion Context Broker
- **Reason:** Orion Context Broker requires MongoDB (not PostgreSQL) for its internal storage
- **Port:** 27017 (standard MongoDB port)
- **Note:** This is separate from PostgreSQL - Spring app uses PostgreSQL, Orion uses MongoDB

### 3.5 Added Orion Context Broker Service
**File:** `docker/docker-compose.yml`
- **Change:** Added FIWARE Orion Context Broker service
- **Reason:** Required for entity management (events, news, citizen services, waste collection, parking, POIs)
- **Database:** Uses MongoDB (not PostgreSQL) - Spring app communicates with Orion via HTTP API, not database
- **Port:** 1026 (standard FIWARE Orion port)
- **Dependencies:** Waits for MongoDB to be healthy
- **Communication:** Spring app connects to Orion via HTTP REST API through Kong, not direct database access

### 3.6 Added LocalStack Health Check
**File:** `docker/docker-compose.yml`
- **Change:** Added health check for LocalStack service
- **Reason:** Spring service depends on LocalStack being healthy, but health check was missing
- **Health Check:** Uses curl to check LocalStack health endpoint

### 3.7 Updated Spring Service Dependencies
**File:** `docker/spring/docker-compose.spring.yml`
- **Change:** Added Kong as a dependency for Spring service
- **Reason:** Spring application needs Kong to be ready before starting
- **Dependencies:** Now waits for Keycloak, LocalStack, and Kong to be healthy

---

## Part 4: Build Configuration Improvements

### 4.1 Kotlin Compiler Options
- Updated to use the new `compilerOptions` API instead of deprecated `kotlinOptions`
- Set JVM target to 21 using `JvmTarget.JVM_21`
- Wrapped configuration in `afterEvaluate` to ensure plugins are applied first

### 4.2 BootJar Task Management
- Added logic in root `build.gradle.kts` to disable `bootJar` for all library modules
- Only `urbo-app` module generates an executable JAR
- Prevents build errors from library modules trying to create executable JARs without main classes

---

## Summary of Files Modified

### Build Configuration Files
- `settings.gradle.kts`
- `build.gradle.kts`
- `gradle/libs.versions.toml`
- `urbo-app/build.gradle.kts`
- `urbo-core/build.gradle.kts`
- `urbo-command/build.gradle.kts`
- `urbo-platform/build.gradle.kts`
- `urbo-catalog/build.gradle.kts`
- `urbo-user-management/build.gradle.kts`

### Spring Configuration Classes (made `open`)
- 25+ `@Configuration` classes across multiple modules
- 10+ `@Service` classes with `@Transactional`
- All `@Bean` methods in configuration classes

### Docker Files
- `docker/spring/Dockerfile`
- `docker/docker-compose.yml`

---

## How to Run

### Option 1: Docker Compose (Recommended)
```bash
cd urbo-cms/backend/docker
docker-compose -f docker-compose.yml -f spring/docker-compose.spring.yml up --build
```

This will start all required services:
- **PostgreSQL** (port 5432) - Main database for Spring app and Keycloak database
- **MongoDB** (port 27017) - Database for Orion Context Broker (separate from PostgreSQL)
- **Keycloak** (port 8090) - Authentication and authorization server
- **Meilisearch** (port 7700) - Search engine
- **LocalStack** (port 4566) - AWS S3 emulator
- **Orion Context Broker** (port 1026) - FIWARE Context Broker for entity management (uses MongoDB internally, Spring app connects via HTTP API)
- **Kong API Gateway** (port 8000) - API gateway that proxies to Orion with Keycloak authentication
- **Imgproxy** (port 8082) - Image processing service
- **Spring Application** (port 8080) - Main backend application

### Option 2: Build JAR Locally, Then Docker
```bash
cd urbo-cms/backend
./gradlew bootJar
# Then use the main Dockerfile that expects pre-built JAR
```

### Option 3: Run Locally (without Docker)
```bash
cd urbo-cms/backend
./gradlew bootRun
```

**Note:** For local development without Docker, you'll need to run the supporting services (PostgreSQL, Keycloak, Meilisearch, LocalStack, Orion, Kong) separately or configure the application to use external services.

---

## Key Takeaways

1. **No GitHub Token Required**: All custom plugins replaced with standard Gradle plugins
2. **Kotlin + Spring Compatibility**: All Spring-managed classes must be `open` in Kotlin
3. **Standard Gradle Setup**: Uses only standard Gradle plugins, making the project more maintainable
4. **Docker Ready**: Full Docker Compose setup with all dependencies (PostgreSQL, Keycloak, Meilisearch, LocalStack, Orion, Kong, Imgproxy)

---

## Notes

- The build process takes approximately 11-12 minutes on first build
- Subsequent builds are faster due to Gradle caching
- All supporting services are configured in `docker-compose.yml` with proper health checks and dependencies
- The Spring application runs on port 8080
- Keycloak runs on port 8090
- Kong API Gateway runs on port 8000 and proxies requests to Orion (port 1026)
- Orion Context Broker provides FIWARE NGSI API for entity management
- Services start in the correct order due to health check dependencies

