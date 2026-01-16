plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(project(":urbo-hypertegrity-adapter"))
    implementation(project(":urbo-core-starter"))
    implementation(project(":urbo-hypertegrity"))
    implementation(project(":urbo-stele"))
    implementation(project(":urbo-notification-sendinblue"))
    implementation(project(":urbo-notification-subscription"))
    implementation(project(":urbo-weather"))
    implementation(project(":urbo-weather-client"))

    implementation(libs.spring.boot)
    implementation(libs.spring.boot.autoconfigure)

    testImplementation(libs.spring.boot.starter.test)
    testImplementation(project(":urbo-test-support"))
}