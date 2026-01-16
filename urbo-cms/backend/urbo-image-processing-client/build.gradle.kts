plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(project(":urbo-common"))
    implementation(project(":urbo-s3-api"))
    implementation(project(":urbo-core-api"))
    implementation(libs.spring.boot.starter)
    implementation(libs.okhttp)
    implementation(libs.gson)

    testImplementation(project(":urbo-s3"))
    testImplementation(libs.okhttp.mockwebserver)
    testImplementation(libs.spring.boot.starter.test)
    testImplementation(libs.testcontainers)
    testImplementation(libs.testcontainers.localstack)
    testImplementation(libs.springmockk)
    testImplementation(libs.mockk)
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}
