plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
    alias(libs.plugins.kotlin.jpa)
}

dependencies {
    implementation(project(":urbo-common"))
    implementation(project(":urbo-core-api"))
    implementation(project(":urbo-command-api"))
    implementation(project(":urbo-permission-adapter"))
    implementation(project(":urbo-notification-api"))
    implementation(project(":urbo-user-management"))
    implementation(project(":urbo-flyway-api"))

    implementation(libs.spring.boot.starter.data.jpa)
    implementation(libs.spring.boot.starter.web)
    implementation(libs.spring.boot.starter.validation)
    implementation(libs.spring.security.core)
    implementation(libs.slf4j.api)
    implementation(libs.jakarta.persistence.api)
    implementation(libs.flyway.core)
    implementation(libs.flyway.database.postgresql)

    runtimeOnly(libs.postgresql)

    testImplementation(project(":urbo-web"))
    testImplementation(project(":urbo-test-support"))
    testImplementation(testFixtures(project(":urbo-user-management")))
    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.mockk)
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}
