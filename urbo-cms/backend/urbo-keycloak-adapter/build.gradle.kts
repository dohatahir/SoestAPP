plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(project(":urbo-common"))
    implementation(project(":urbo-auth-adapter"))

    implementation(libs.spring.boot.starter.web)
    implementation(libs.keycloak.admin.client)

    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.testcontainers.keycloak)
    testImplementation(libs.testcontainers.junit.jupiter)
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}