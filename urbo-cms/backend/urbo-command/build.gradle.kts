plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
    alias(libs.plugins.kotlin.jpa)
}

dependencies {
    implementation(project(":urbo-common"))
    implementation(project(":urbo-command-api"))

    implementation(libs.spring.boot.starter.data.jpa)
    implementation(libs.kotlin.stdlib.jdk8)
    implementation(libs.kotlin.reflect)

    testImplementation(libs.spring.boot.starter.test)
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}