# Database Table Population Guide

This document explains how each table in the `urbo` database gets filled with data from the project logic.

## Data Flow Architecture

The system follows this general pattern:
1. **External Data Sources** → **Adapters** → **Services** → **Repositories** → **Database Tables**
2. **API Controllers** → **Services** → **Repositories** → **Database Tables**
3. **Scheduled Jobs** → **Adapters** → **Services** → **Repositories** → **Database Tables**

---

## Table Population Methods

### 1. **EVENT TABLES** (`event`, `event_occurrence`, `event_categories`, `event_source_category`)

**How it's populated:**
- **Scheduled Sync (Primary):** `EventsScheduler` runs every 30 minutes (configurable)
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/event/EventsScheduler.kt`
  - Flow: `EventsScheduler` → `EventAdapter` → `EventIntegrationService` → `EventService` → `EventRepository`
  - Fetches data from **Orion Context Broker** via `HypertegrityEventAdapter`
  - Converts Orion DTOs to Event entities using `OrionEventAssembler`
  
- **Push Integration (Secondary):** `EventPushIntegrationController` accepts POST requests
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/event/EventPushIntegrationController.kt`
  - Endpoint: `POST /v1/events/push-integration`
  - Allows external systems to push event data directly

**Key Services:**
- `EventService.save()` - Handles upsert logic (updates if externalId exists, creates new otherwise)
- `EventIntegrationService` - Resolves categories before saving
- `OrionEventAssembler` - Converts Orion API responses to Event entities

**Configuration:**
```properties
urbo.scheduler.event.enabled=true
urbo.scheduler.event.fixed-rate=PT30M
```

---

### 2. **NEWS TABLES** (`news`, `news_authors`, `news_source`, `news_source_category`)

**How it's populated:**
- **Scheduled Sync (Primary):** `NewsScheduler` runs every 30 minutes
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/news/NewsScheduler.kt`
  - Flow: `NewsScheduler` → `NewsAdapter` → `NewsService` → `NewsRepository`
  - Fetches from **Orion Context Broker** via `HypertegrityNewsAdapter`
  - Converts using `OrionNewsAssembler`

- **Manual API (Secondary):** `NewsController` accepts POST/PUT requests
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/news/NewsController.kt`
  - Endpoints: `POST /v1/news`, `PUT /v1/news/{id}`, `PATCH /v1/news/{id}/visibility`

- **Push Integration:** `NewsPushIntegrationController`
  - Endpoint: `POST /v1/news/push-integration`

**Key Services:**
- `NewsService.save()` - Upserts based on `externalId`
- `NewsService.createNews()` - Creates new news with categories

**Configuration:**
```properties
urbo.scheduler.news.enabled=true
urbo.scheduler.news.fixed-rate=PT30M
```

---

### 3. **POI TABLES** (`poi`, `poi_source_category`)

**How it's populated:**
- **Scheduled Sync (Primary):** `PoiScheduler` runs periodically
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/poi/PoiScheduler.kt`
  - Flow: `PoiScheduler` → `PoiUpdateService` → `PoiIntegrationService` → `PoiService` → `PoiRepository`
  - Fetches from **Orion Context Broker**

- **Push Integration:** `PoiPushIntegrationController`
  - Endpoint: `POST /v1/pois/push-integration`

**Key Services:**
- `PoiUpdateService.update()` - Orchestrates POI updates
- `PoiIntegrationService` - Handles category resolution

---

### 4. **CITIZEN SERVICE TABLES** (`citizen_service`, `citizen_service_tags`)

**How it's populated:**
- **Scheduled Sync (Primary):** `CitizenScheduler` runs every 30 minutes
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/citizenService/CitizenScheduler.kt`
  - Flow: `CitizenScheduler` → `CitizenAdapter` → `CitizenServiceService` → `CitizenServiceRepository`
  - Fetches from **Orion Context Broker**

- **Manual API:** `CitizenController` accepts POST/PUT/PATCH requests
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/citizenService/CitizenController.kt`
  - Endpoints: `POST /v1/citizenServices`, `PUT /v1/citizenServices/{id}`, `PATCH /v1/citizenServices/{id}/visibility`

- **Push Integration:** `CitizenServicePushIntegrationController`
  - Endpoint: `POST /v1/citizen-services/push-integration`

**Key Services:**
- `CitizenServiceService.save()` - Upserts citizen services

**Configuration:**
```properties
urbo.scheduler.citizen-service.enabled=true
urbo.scheduler.citizen-service.fixed-rate=PT30M
```

---

### 5. **PARKING TABLES** (`parking_area`, `parking_description`, `parking_opening_hours`, `parking_price_description`, `parking_special_opening_hours`, `parking_special_opening_hours_description`)

**How it's populated:**
- **Scheduled Sync (Primary):** `ParkingScheduler` runs every 3 minutes (more frequent!)
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/parking/ParkingScheduler.kt`
  - Flow: `ParkingScheduler` → `ParkingAdapter` → `ParkingService` → `ParkingAreaRepository`
  - Fetches from **Orion Context Broker**

- **Manual API:** `ParkingController` accepts PUT requests for opening times
  - Endpoints: `PUT /v1/parking/{id}/opening-times`, `PUT /v1/parking/{id}/special-opening-times`

- **Push Integration:** `ParkingPushIntegrationController`
  - Endpoint: `POST /v1/parking/push-integration`

**Configuration:**
```properties
urbo.scheduler.parking.enabled=true
urbo.scheduler.parking.fixed-rate=PT3M
```

---

### 6. **WASTE COLLECTION TABLES** (`waste_collection_location`, `waste_collection_date`)

**How it's populated:**
- **Scheduled Sync (Primary):** `WasteScheduler` runs every 30 minutes
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/waste/WasteScheduler.kt`
  - Flow: `WasteScheduler` → `WasteAdapter` → `WasteService` → `WasteCollectionLocationRepository`
  - Fetches from **Orion Context Broker**

- **Push Integration:** `WastePushIntegrationController`
  - Endpoint: `POST /v1/waste/push-integration`

**Configuration:**
```properties
urbo.scheduler.waste-collection.enabled=true
urbo.scheduler.waste-collection.fixed-rate=PT30M
```

---

### 7. **CATEGORY TABLES** (`category`, `category_name`, `category_group`, `category_group_name`, `source_category`)

**How it's populated:**
- **Manual API (Primary):** `CategoryController` accepts POST/PUT requests
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/category/CategoryController.kt`
  - Endpoints: `POST /v1/categories`, `PUT /v1/categories/{id}`, `PATCH /v1/categories/order`
  - Requires permission: `CATEGORY_WRITE`

- **Automatic Creation:** Categories are auto-created when syncing events/news/POIs
  - `CategoryService.findOrCreateSourceCategories()` is called during integration
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/domain/model/category/CategoryService.kt`

- **Category Groups:** `CategoryGroupController`
  - Endpoints: `POST /v1/category-groups`, `PUT /v1/category-groups/{id}`

**Key Services:**
- `CategoryService.createCategory()` - Creates new categories
- `CategoryService.findOrCreateSourceCategories()` - Auto-creates source categories from external data

---

### 8. **USER TABLES** (`users`, `user_roles`, `roles`, `role_permissions`)

**How it's populated:**
- **Initial Admin User:** `AdminUserInitializer` runs on application startup
  - Location: `urbo-user-management/src/main/kotlin/io/swcode/urbo/user/management/infrastructure/AdminUserInitializer.kt`
  - Creates admin user if `admin.user.creation-enabled=true`
  - Creates "Admin" role with all permissions if it doesn't exist

- **Manual API:** User management endpoints (if implemented)
  - Managed through Keycloak integration

**Configuration:**
```properties
admin.user.creation-enabled=true
admin.user.email=test@test.de
admin.user.first-name=Admin
admin.user.last-name=User
```

---

### 9. **FEEDBACK TABLES** (`feedback_form`, `feedback_question`, `feedback_option`, `feedback_submission`, `feedback_answer`, `feedback_question_localized_name`, `feedback_option_localized_text`)

**How it's populated:**
- **Manual API (Primary):** `FeedbackController` accepts POST requests
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/feedback/FeedbackController.kt`
  - Endpoints:
    - `POST /v1/feedback-form` - Create feedback form (requires permission)
    - `POST /v1/feedback-submissions` - Submit feedback (public)

**Key Services:**
- `FeedbackService.createFeedbackForm()` - Creates feedback forms
- `FeedbackService.submitFeedback()` - Saves user submissions

---

### 10. **ACCESSIBILITY FEEDBACK TABLES** (`accessibility_feedback`, `accessibility_feedback_image_filenames`)

**How it's populated:**
- **Manual API:** `AccessibilityFeedbackController` accepts POST requests
  - Location: `urbo-core/src/main/kotlin/io/swcode/urbo/cms/application/accessibilityFeedback/AccessibilityFeedbackController.kt`
  - Endpoint: `POST /v1/accessibility-feedback-submissions`

**Key Services:**
- `AccessibilityFeedbackService` - Handles accessibility feedback submissions

---

### 11. **TAG TABLES** (`tag`, `tag_localized_names`)

**How it's populated:**
- **Manual API:** `CitizenController` accepts POST requests
  - Endpoint: `POST /v1/citizen-service-tags`
  - Also: `PATCH /v1/tags/{tagId}/citizen-services` - Links tags to services

**Key Services:**
- `TagService` - Manages tags for citizen services

---

### 12. **CONTENT PAGE TABLES** (`content_page`, `content_page_i18n`)

**How it's populated:**
- **Manual API:** Content page management endpoints (if implemented)
- Likely managed through CMS interface

---

### 13. **LEGAL PAGE TABLES** (`legal_page`, `legal_page_i18n`)

**How it's populated:**
- **Manual API:** `LegalPageService` manages legal pages
  - Location: `urbo-legal/src/main/kotlin/io/swcode/urbo/legal/domain/LegalPageService.kt`

---

### 14. **STELE TABLES** (`stele`, `stele_configuration`, `stele_screensaver`, `stele_screensaver_slide`, `stele_widget`, `slide_folder`, `screensaver_folder_selections`)

**How it's populated:**
- **Manual API:** Stele management endpoints
  - Location: `urbo-stele/src/main/kotlin/io/swcode/urbo/stele/domain/SteleService.kt`
  - Manages digital signage/kiosk configurations

---

### 15. **CONTACT TABLE** (`contact`)

**How it's populated:**
- **Manual API:** Contact management
  - Location: `urbo-stele/src/main/kotlin/io/swcode/urbo/stele/domain/contact/ContactService.kt`

---

### 16. **NOTIFICATION TABLES** (`notification_opt_out`)

**How it's populated:**
- **Manual API:** Notification subscription management
  - Location: `urbo-notification-subscription/src/main/kotlin/io/swcode/urbo/notification/subscription/domain/NotificationOptOutService.kt`

---

### 17. **QUEUE TABLES** (`queue_tasks`, `dead_letter_tasks`)

**How it's populated:**
- **Internal System:** Background job queue
  - Location: `urbo-queue/src/main/kotlin/io/swcode/urbo/cms/queue/`
  - Used for async tasks like image downloads

---

### 18. **SYSTEM TABLES** (`shedlock`, `flyway_schema_history_*`)

**How it's populated:**
- **Shedlock:** Automatically managed by ShedLock library for distributed locking
- **Flyway:** Automatically managed by Flyway migration tool
  - Migration files: `urbo-core/src/main/resources/db/migration/`

---

## Data Flow Summary

### External Data → Database (Orion Context Broker)
```
Orion Context Broker (HTTP API)
    ↓
Hypertegrity Adapter (fetches data)
    ↓
Orion*Assembler (converts DTOs to entities)
    ↓
*Scheduler (scheduled job, every 30min/3min)
    ↓
*Service.save() (business logic, upsert)
    ↓
*Repository.save() (JPA/Hibernate)
    ↓
PostgreSQL Database
```

### API Request → Database (Manual Entry)
```
HTTP POST/PUT Request
    ↓
*Controller (REST endpoint)
    ↓
*Service.create()/update() (business logic)
    ↓
*Repository.save() (JPA/Hibernate)
    ↓
PostgreSQL Database
```

---

## Key Configuration Files

- **Scheduler Settings:** `urbo-core/src/main/resources/application.properties`
- **Database Connection:** `urbo-core/src/main/resources/application-local.properties`
- **Orion API URLs:** Configured in application properties

---

## Testing Data Population

You can manually trigger data sync by:
1. **Calling scheduler methods directly** (in tests or via admin endpoints)
2. **Using push integration endpoints** to simulate external systems
3. **Running population scripts:** `scripts/populate-hamburg-data.js`

---

## Important Notes

1. **Upsert Logic:** Most services use `externalId` to determine if data should be updated or created
2. **Category Auto-Creation:** Categories are automatically created when syncing events/news/POIs if they don't exist
3. **Scheduled Jobs:** Use ShedLock to prevent concurrent execution across multiple instances
4. **Transaction Management:** All save operations are wrapped in `@Transactional`
5. **Image Downloads:** Images are downloaded asynchronously via queue tasks after entity creation
