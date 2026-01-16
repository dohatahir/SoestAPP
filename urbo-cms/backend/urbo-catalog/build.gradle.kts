plugins {
    `version-catalog`
    `maven-publish`
}


// Define version catalog to publish
catalog {
    versionCatalog {
        // Load catalog from file
        from(files("../gradle/libs.versions.toml"))

        val versionRef = version("urbo", rootProject.version.toString())
        // Add all modules to published catalog
        rootProject.allprojects.filter {
            it != rootProject && it.name != "urbo-platform" && it.name != "urbo-catalog"
        }.forEach {
            library(it.name, it.group.toString(), it.name).apply {
                versionRef(versionRef)
            }
        }
    }
}

publishing {
    publications {
        create<MavenPublication>("catalog") {
            from(components["versionCatalog"])
        }
    }
}