plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(libs.spring.boot.starter.web)
    implementation(libs.jakarta.persistence.api)
    implementation(libs.jackson.module.kotlin)
    implementation(project(":urbo-command-api"))
    implementation(project(":urbo-meilisearch-api"))

    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.mockk)
    testImplementation(libs.springmockk)
}