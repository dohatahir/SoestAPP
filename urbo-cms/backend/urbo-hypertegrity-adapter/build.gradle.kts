plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(project(":urbo-common"))
    implementation(project(":urbo-core"))
    implementation(project(":urbo-meilisearch-api"))
    implementation(project(":urbo-core-api"))

    implementation(project(":urbo-hypertegrity"))
    implementation(libs.jackson.databind)
    implementation(libs.spring.boot.starter.data.jpa)
    implementation(libs.spring.boot.starter.web)
    implementation(libs.commons.text)

    testImplementation(libs.mockk)
    testImplementation(libs.spring.boot.starter.test)
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}

tasks.test {
    useJUnitPlatform()
}