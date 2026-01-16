plugins {
    alias(libs.plugins.kotlin.jvm)
    id("org.springframework.boot")
    id("io.spring.dependency-management")
}

dependencies {
    implementation(libs.spring.boot.starter.web)
    implementation(platform(libs.jackson.bom))

    api(project(":urbo-search-index"))
    implementation(project(":urbo-command-api"))
    implementation(project(":urbo-meilisearch-api"))
}