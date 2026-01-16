plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(project(":urbo-common"))
    implementation(project(":urbo-notification-api"))
    implementation(libs.spring.boot)
    implementation(libs.slf4j.api)
    implementation(libs.jackson.core)
    implementation(libs.jackson.databind)

    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.mockk)
    testImplementation(libs.spring.cloud.wiremock)
}

tasks.test {
    useJUnitPlatform()
}