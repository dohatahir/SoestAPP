plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
    alias(libs.plugins.kotlin.jpa)
}

dependencies {
    api(project(":urbo-s3-api"))
    api(project(":urbo-common"))
    implementation(project(":urbo-s3"))
    implementation(libs.spring.boot.starter.web)
    implementation(libs.awssdk.s3)
    implementation(libs.awssdk.s3.transfermanager)
    implementation(libs.awssdk.crt)

    testImplementation(project(":urbo-test-support"))
    testImplementation(libs.mockk)
    testImplementation(libs.spring.boot.starter.test)
    testRuntimeOnly(files(sourceSets.main.get().resources.srcDirs))
}