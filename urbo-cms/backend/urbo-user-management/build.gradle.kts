plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
    `java-test-fixtures`
    alias(libs.plugins.kotlin.jpa)
}

dependencies {
    runtimeOnly(libs.postgresql)

    implementation(project(":urbo-common"))
    implementation(project(":urbo-permission-adapter"))
    implementation(project(":urbo-auth-adapter"))
    implementation(project(":urbo-flyway-api"))

    implementation(libs.spring.boot.starter.data.jpa)
    implementation(libs.spring.boot.starter.web)

    implementation(platform(libs.jackson.bom))
    implementation(libs.jackson.databind)
    implementation(libs.jackson.core)
    implementation(libs.jackson.module.kotlin)
    implementation(libs.jackson.annotations)

    implementation(libs.jakarta.persistence.api)
    implementation(libs.hypersistence.utils.hibernate)
    implementation(libs.spring.security.oauth2.jose)
    implementation(libs.spring.security.oauth2.resource.server)
    implementation(libs.kotlin.stdlib.jdk8)
    implementation(libs.spring.boot.starter.validation)


    testImplementation(project(":urbo-test-support"))
    testImplementation(project(":urbo-web"))
    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.flyway.core)
    testImplementation(libs.flyway.database.postgresql)
    testImplementation(libs.spring.security.test)
    testImplementation(libs.springmockk)
    testImplementation(libs.mockk)
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")

    testFixturesImplementation(project(":urbo-auth-adapter"))
    testFixturesImplementation(project(":urbo-permission-adapter"))
    testFixturesImplementation(libs.spring.boot.starter.test)
    testFixturesImplementation(libs.spring.security.test)
    testFixturesImplementation(libs.spring.security.oauth2.resource.server)
    testFixturesImplementation(libs.spring.security.oauth2.jose)
    testFixturesImplementation(libs.mockk)
}