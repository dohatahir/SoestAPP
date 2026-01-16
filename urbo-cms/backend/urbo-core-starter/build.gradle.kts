plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(project(":urbo-core"))
    implementation(project(":urbo-legal"))
    implementation(project(":urbo-command"))
    implementation(project(":urbo-image-processing-client"))
    implementation(project(":urbo-search-meilisearch"))
    implementation(project(":urbo-queue"))
    implementation(project(":urbo-keycloak-adapter"))
    implementation(project(":urbo-web"))

    implementation(libs.spring.boot.autoconfigure)
}
