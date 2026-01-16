plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
    alias(libs.plugins.kotlin.jpa)
}

dependencies {
    implementation(project(":urbo-common"))
    implementation(project(":urbo-s3-api"))

    implementation(libs.jackson.databind)
    implementation(libs.spring.boot)
    implementation(libs.awssdk.s3)
    implementation(libs.awssdk.s3.transfermanager)
    implementation(libs.awssdk.crt)
    implementation(libs.jakarta.annotation.api)

    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.mockk)
    testImplementation(libs.spring.cloud.wiremock)
    testImplementation(libs.testcontainers.localstack)
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}