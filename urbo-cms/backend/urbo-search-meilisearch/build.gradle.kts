plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(project(":urbo-common"))
    implementation(project(":urbo-meilisearch-api"))
    implementation(libs.spring.boot)
    implementation(libs.slf4j.api)
    implementation(libs.meilisearch)
    implementation(libs.jackson.core)
    implementation(libs.jackson.databind)

    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.testcontainers)
    testImplementation(libs.mockk)
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}