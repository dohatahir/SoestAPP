plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
    alias(libs.plugins.kotlin.jpa)
}

dependencies {
    implementation(libs.spring.boot.starter.web)
    implementation(libs.spring.boot.starter.data.jpa)
    implementation(libs.spring.security.oauth2.jose)
    implementation(project(":urbo-permission-adapter"))
    implementation(project(":urbo-common"))
    implementation(project(":urbo-command-api"))
    implementation(project(":urbo-flyway-api"))
    implementation(libs.spring.boot)
    implementation(libs.db.queue.core)
    implementation(libs.db.queue.spring)
    implementation(libs.jackson.databind)
    implementation(libs.jackson.core)
    implementation(libs.jackson.module.kotlin)
    implementation(libs.jakarta.annotation.api)

    implementation(libs.opentelemetry.api)

    testImplementation(project(":urbo-test-support"))
    testImplementation(libs.swagger.request.validator.mockmvc)
    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.spring.security.test)
    testImplementation(libs.mockk)
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}

// Workaround for Windows file locking issue
// Configure processResources to handle locked files gracefully
tasks.processResources {
    // Configure to overwrite files instead of cleaning first
    duplicatesStrategy = org.gradle.api.file.DuplicatesStrategy.INCLUDE
}