plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(project(":urbo-common"))

    implementation(libs.jackson.annotations)
    implementation(libs.jackson.core)
    implementation(libs.jackson.databind)
    implementation(libs.jackson.module.kotlin)
    implementation(libs.spring.boot)

    // Feign Client
    implementation(libs.spring.cloud.starter.openfeign)
    implementation(libs.oauth2.oidc.sdk)


    testImplementation(libs.spring.cloud.wiremock)
    testImplementation(libs.mockk)
    testImplementation(libs.spring.boot.starter.test)
    testImplementation(project(":urbo-test-support"))  {
        exclude(group = "io.swcode.urbo", module = "urbo-flyway")
    }
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}
