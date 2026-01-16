plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(project(":urbo-common"))
    implementation(project(":urbo-flyway-api"))

    implementation(libs.flyway.core)
    implementation(libs.flyway.database.postgresql)
    implementation(libs.spring.boot.autoconfigure)
    implementation(libs.spring.boot.starter.flyway)

    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.mockk)
}