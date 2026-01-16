plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(project(":urbo-command-api"))
    implementation(project(":urbo-flyway"))
    implementation(libs.swagger.request.validator.mockmvc)

    api(libs.spring.security.oauth2.jose)
    api(libs.testcontainers.localstack)
    api(libs.testcontainers.postgresql)
    api(libs.spring.security.test)
    api(libs.spring.boot.starter.test)
    api(libs.spring.boot.webmvc.test)
    api(libs.jakarta.transaction.api)
    api(libs.jackson.module.kotlin)
    api(libs.spring.cloud.wiremock)
}