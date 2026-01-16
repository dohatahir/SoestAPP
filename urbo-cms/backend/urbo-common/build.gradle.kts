plugins {
    alias(libs.plugins.kotlin.jvm)
    `java-library`
    alias(libs.plugins.kotlin.jpa)
    kotlin("kapt")
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    api(libs.slf4j.api)
    api(libs.guava)

    implementation(libs.jakarta.persistence.api)
    
    testImplementation(libs.spring.boot.starter.test)
    testImplementation("io.kotest:kotest-runner-junit5:5.8.0")
    testImplementation("io.kotest:kotest-assertions-core:5.8.0")
}

tasks.test {
    useJUnitPlatform()
}

