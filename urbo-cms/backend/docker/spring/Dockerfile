FROM eclipse-temurin:21-jdk-alpine as build

WORKDIR /workspace/app

# Install dependencies for Gradle wrapper
RUN apk add --no-cache bash

# Copy Gradle wrapper files first for better caching
COPY gradle ./gradle
COPY gradlew ./
COPY gradle.properties* ./
COPY settings.gradle.kts ./
COPY build.gradle.kts ./

# Copy version catalog
COPY gradle/libs.versions.toml ./gradle/

# Copy buildSrc if it exists
COPY buildSrc ./buildSrc

# Make gradlew executable
RUN chmod +x ./gradlew

# Download dependencies (this layer will be cached if dependencies don't change)
RUN ./gradlew dependencies --no-daemon || true

# Copy source code (this layer changes more frequently)
# Copy all urbo-* directories explicitly to ensure all modules are included
COPY urbo-app ./urbo-app
COPY urbo-catalog ./urbo-catalog
COPY urbo-command ./urbo-command
COPY urbo-common ./urbo-common
COPY urbo-core ./urbo-core
COPY urbo-core-api ./urbo-core-api
COPY urbo-core-starter ./urbo-core-starter
COPY urbo-hypertegrity ./urbo-hypertegrity
COPY urbo-hypertegrity-adapter ./urbo-hypertegrity-adapter
COPY urbo-image-processing-client ./urbo-image-processing-client
COPY urbo-queue ./urbo-queue
COPY urbo-s3 ./urbo-s3
COPY urbo-search-meilisearch ./urbo-search-meilisearch
COPY urbo-keycloak-adapter ./urbo-keycloak-adapter
COPY urbo-auth-adapter ./urbo-auth-adapter
COPY urbo-user-management ./urbo-user-management
COPY urbo-permission-adapter ./urbo-permission-adapter
COPY urbo-web ./urbo-web
COPY urbo-meilisearch-api ./urbo-meilisearch-api
COPY urbo-s3-api ./urbo-s3-api
COPY urbo-command-api ./urbo-command-api
COPY urbo-platform ./urbo-platform
COPY urbo-search-index ./urbo-search-index
COPY urbo-search-index-starter ./urbo-search-index-starter
COPY urbo-s3-starter ./urbo-s3-starter
COPY urbo-stele ./urbo-stele
COPY urbo-notification-api ./urbo-notification-api
COPY urbo-notification-sendinblue ./urbo-notification-sendinblue
COPY urbo-notification-subscription ./urbo-notification-subscription
COPY urbo-flyway ./urbo-flyway
COPY urbo-flyway-api ./urbo-flyway-api
COPY urbo-test-support ./urbo-test-support
COPY urbo-legal ./urbo-legal
COPY urbo-weather ./urbo-weather
COPY urbo-weather-client ./urbo-weather-client

# Build the application with increased timeout and retry
RUN ./gradlew bootJar --no-daemon \
    --build-cache \
    -Dorg.gradle.daemon=false \
    -Dorg.gradle.parallel=true \
    -Dorg.gradle.caching=true \
    || (sleep 5 && ./gradlew bootJar --no-daemon --build-cache)

FROM eclipse-temurin:21-jdk-alpine

WORKDIR /app

COPY --from=build /workspace/app/urbo-app/build/libs/*.jar /app.jar

ENV APP_NAME urbo-cms

ENV SPRING_PROFILE=local

EXPOSE 8080

ENTRYPOINT exec java -jar /app.jar
