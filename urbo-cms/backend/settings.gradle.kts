rootProject.name = "urbo-cms"

pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}

plugins {
    // Apply the foojay-resolver plugin to allow automatic download of JDKs
    id("org.gradle.toolchains.foojay-resolver-convention") version "1.0.0"
    id("de.fayard.refreshVersions") version "0.60.6"
}

refreshVersions {
    rejectVersionIf {
        candidate.stabilityLevel.isLessStableThan(de.fayard.refreshVersions.core.StabilityLevel.Stable)
    }
}

include(
    "urbo-app",
    "urbo-catalog",
    "urbo-command",
    "urbo-common",
    "urbo-core",
    "urbo-core-api",
    "urbo-core-starter",
    "urbo-hypertegrity",
    "urbo-hypertegrity-adapter",
    "urbo-image-processing-client",
    "urbo-queue",
    "urbo-s3",
    "urbo-search-meilisearch",
    "urbo-keycloak-adapter",
    "urbo-auth-adapter",
    "urbo-user-management",
    "urbo-permission-adapter",
    "urbo-web",
    "urbo-meilisearch-api",
    "urbo-s3-api",
    "urbo-command-api",
    "urbo-platform",
    "urbo-search-index",
    "urbo-search-index-starter",
    "urbo-s3-starter",
    "urbo-stele",
    "urbo-notification-api",
    "urbo-notification-sendinblue",
    "urbo-notification-subscription",
    "urbo-flyway",
    "urbo-flyway-api",
    "urbo-test-support",
    "urbo-legal",
    "urbo-weather",
    "urbo-weather-client"
)