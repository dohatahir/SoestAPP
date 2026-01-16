# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Setup

### Prerequisites
- Docker and Docker Compose
- JDK 21 (if running Spring Boot application locally without Docker)

### Starting the Application

1. **Start Docker containers** (from the `/docker` directory):
   ```shell
   cd docker
   docker-compose up
   ```
   Wait for all services to be fully initialized (Postgres, Keycloak, MeiliSearch, LocalStack, imgproxy).

2. **Run the Spring Boot application**:
   - **Using IDE**: Run the `main` method in `io.swcode.urbo.cms.app.UrboCmsApplication`
   - **Using Gradle**:
     ```shell
     ./gradlew :urbo-app:bootRun
     ```

3. **Run containers including Spring application** (alternative to steps above):
   ```shell
   cd docker
   docker-compose -f ./docker-compose.yml -f ./spring/docker-compose.spring.yml up
   ```

## Common Commands

### Build
```shell
./gradlew build          # Build entire project
./gradlew :urbo-core:build  # Build specific module
./gradlew clean build    # Clean and build
```

### Testing
```shell
./gradlew test                        # Run all tests
./gradlew :urbo-core:test            # Run tests for specific module
./gradlew test --tests CategoryServiceTest  # Run specific test class
```

### Code Coverage
```shell
./gradlew koverHtmlReport   # Generate HTML coverage report
./gradlew koverXmlReport    # Generate XML coverage report
./gradlew koverVerify       # Verify coverage thresholds
```

### Code Quality
```shell
./gradlew check      # Run all checks
./gradlew sonar      # Run SonarQube analysis
```

## Architecture

### Multi-Module Structure

This is a Gradle multi-module project with 25 modules organized in a modular, layered architecture:

- **urbo-app**: Main Spring Boot application entry point. Imports and orchestrates all other modules.
- **urbo-core**: Core business logic with domain models, services, repositories, and REST controllers. Contains the main feature modules (categories, POIs, events, news, parking, waste, citizen services, etc.).
- **urbo-web**: Web layer with security configuration, exception handling, and CORS setup.
- **urbo-command**: Command pattern implementation for complex operations.
- **urbo-queue**: Queue/messaging functionality.
- **urbo-common**: Shared utilities and common code.

**Adapter Modules** (Infrastructure implementations):
- **urbo-keycloak-adapter**: Keycloak authentication integration
- **urbo-hypertegrity-adapter**: Hypertegrity service integration
- **urbo-auth-adapter**: Authentication adapter layer
- **urbo-permission-adapter**: Permission management adapter
- **urbo-search-meilisearch**: MeiliSearch integration for search functionality
- **urbo-image-processing-client**: Image processing service client

**API Modules** (Interfaces/contracts):
- **urbo-core-api**: Core API contracts
- **urbo-command-api**: Command pattern interfaces
- **urbo-meilisearch-api**: MeiliSearch API abstractions
- **urbo-s3-api**: S3 storage API abstractions

**Library Modules**:
- **urbo-s3**: S3 storage implementation
- **urbo-s3-starter**: S3 Spring Boot starter
- **urbo-search-index**: Search indexing abstraction
- **urbo-search-index-starter**: Search index Spring Boot starter
- **urbo-hypertegrity**: Hypertegrity service library
- **urbo-stele**: Stele integration
- **urbo-catalog**: Catalog functionality
- **urbo-user-management**: User management domain
- **urbo-platform**: Platform utilities

### Domain-Driven Design

The `urbo-core` module follows DDD patterns with clear separation:

```
urbo-core/src/main/kotlin/io/swcode/urbo/cms/
├── application/           # REST controllers and DTOs
│   ├── category/         # CategoryController, CategoryDto
│   ├── poi/              # POI controllers
│   ├── event/            # Event controllers
│   ├── news/             # News controllers
│   └── ...
├── domain/               # Domain models, services, repositories
│   └── model/
│       ├── category/     # Category, CategoryService, CategoryRepository
│       ├── poi/          # POI domain logic
│       ├── event/        # Event domain logic
│       └── shared/       # Shared domain concepts (Localization, etc.)
└── CoreConfiguration.kt  # Module configuration
```

**Pattern**: Controllers (application layer) → Services (domain layer) → Repositories (persistence layer)

### Key Technologies

- **Language**: Kotlin with JDK 21
- **Framework**: Spring Boot (Web, Data JPA, Security, Actuator)
- **Database**: PostgreSQL 14 with Flyway migrations (located in `urbo-core/src/main/resources/db/migration`)
- **ORM**: Hibernate/JPA with Blaze-Persistence for advanced queries
- **Security**: Spring Security with OAuth2 Resource Server + Keycloak for authentication/authorization
- **Search**: MeiliSearch for full-text search capabilities
- **Storage**: S3-compatible storage (LocalStack for development)
- **Image Processing**: imgproxy for image transformations
- **Testing**: JUnit 5, MockK, Spring Boot Test, Testcontainers (PostgreSQL)
- **Build**: Gradle with Kotlin DSL, custom convention plugins in `buildSrc`
- **Dependency Management**: refreshVersions plugin for version management

### Security Architecture

- OAuth2 Resource Server with JWT tokens
- Keycloak as identity provider (runs on port 8090 in development)
- Method-level security with `@PreAuthorize` annotations
- Permission-based access control (e.g., `CATEGORY_WRITE`, `CATEGORY_READ`, `CATEGORY_DELETE`)
- CORS configuration in `SecurityConfiguration`
- Custom `KeycloakTokenConverter` for JWT claim extraction

### Database Migrations

- Flyway migrations are in `urbo-core/src/main/resources/db/migration`
- Naming convention: `V{version}__{description}.sql`
- Migrations run automatically on application startup
- Development database runs on `localhost:5432` with credentials `postgres/postgres`

### Testing Strategy

- Unit tests use MockK for mocking
- Integration tests use `@SpringBootTest` with Testcontainers for PostgreSQL
- Controller tests use MockMvc with Spring Security Test support
- Test fixtures available in `testFixtures` source set for shared test utilities
- OpenAPI validation with `swagger-request-validator-mockmvc`

### Module Dependencies

The dependency flow follows clean architecture principles:
1. **urbo-app** depends on all feature modules
2. Feature modules depend on API modules (interfaces)
3. Adapter modules implement API module interfaces
4. **urbo-core** is the largest module containing business logic
5. Starter modules provide auto-configuration for Spring Boot

When adding new features:
- Add controllers to `urbo-core/application`
- Add domain logic to `urbo-core/domain/model`
- Follow existing patterns for DTOs, Services, and Repositories
- Add security annotations to controllers as needed
- Write tests alongside implementation
