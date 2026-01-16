plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(libs.spring.boot.starter.web)

    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.testcontainers.postgresql)
    testImplementation(libs.mockk)
    testImplementation(libs.spring.security.test)
    testImplementation(project(":urbo-web"))
    testImplementation(project(":urbo-command-api"))
    testImplementation(project(":urbo-test-support"))
    testImplementation(testFixtures(project(":urbo-user-management")))
}
