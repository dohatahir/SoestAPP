plugins {
    kotlin("jvm") version libs.versions.kotlin.get() apply false
    id("org.springframework.boot") version libs.versions.spring.boot.get() apply false
    id("io.spring.dependency-management") version "1.1.7" apply false
}

// Configure all projects
allprojects {
    group = "io.swcode.urbo"
    version = "1.0.30"
    
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}

// Configure all subprojects
subprojects {
    // Don't apply plugins here - each module declares its own plugins
    // Just configure common settings
    
    // Disable bootJar for all modules except urbo-app (the main application)
    afterEvaluate {
        if (plugins.hasPlugin("org.springframework.boot") && name != "urbo-app") {
            tasks.named("bootJar") {
                enabled = false
            }
            tasks.named("jar") {
                enabled = true
            }
        }
        
        // Configure Kotlin compilation for modules that use Kotlin
        if (plugins.hasPlugin("org.jetbrains.kotlin.jvm")) {
            tasks.withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompile> {
                compilerOptions {
                    jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_21)
                    freeCompilerArgs.add("-Xjsr305=strict")
                }
            }
        }
        
        // Configure test tasks to not fail when no tests are discovered and use JUnit Platform
        // Only configure if the test task exists (some modules like urbo-catalog don't have test tasks)
        tasks.findByName("test")?.let { testTask ->
            if (testTask is org.gradle.api.tasks.testing.Test) {
                testTask.failOnNoDiscoveredTests = false
                testTask.useJUnitPlatform()
            }
        }
    }
}