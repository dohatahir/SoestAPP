plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
    alias(libs.plugins.kotlin.jpa)
    kotlin("kapt")
    jacoco
}

dependencies {
    runtimeOnly(libs.postgresql)
    implementation(platform(libs.jackson.bom))

    implementation(project(":urbo-common"))
    implementation(project(":urbo-permission-adapter"))
    implementation(project(":urbo-meilisearch-api"))
    implementation(project(":urbo-search-index-starter"))
    implementation(project(":urbo-flyway-api"))

    implementation(libs.spring.boot.starter.data.jpa)
    implementation(libs.spring.boot.starter.web)
    implementation(libs.spring.boot.starter.validation)
    implementation(libs.spring.security.oauth2.jose)
    implementation(libs.spring.security.oauth2.resource.server)
    implementation(libs.kotlin.stdlib.jdk8)

    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.testcontainers.postgresql)
    testImplementation(libs.mockk)
    testImplementation(libs.spring.security.test)
    testImplementation(project(":urbo-web"))
    testImplementation(project(":urbo-command-api"))
    testImplementation(project(":urbo-test-support"))
    testImplementation(testFixtures(project(":urbo-user-management")))
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}

kotlin {
    compilerOptions.freeCompilerArgs.add("-Xemit-jvm-type-annotations")
}
