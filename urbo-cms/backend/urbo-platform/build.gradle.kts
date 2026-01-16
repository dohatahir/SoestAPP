plugins {
    `java-platform`
    `maven-publish`
}

val libsCatalog = extensions.getByType<VersionCatalogsExtension>().named("libs")

dependencies {
    // Define platform
    constraints {
        // Add all libraries from libs catalog to platform
        libsCatalog.libraryAliases.forEach { libAlias ->
            libsCatalog.findLibrary(libAlias).also {
                api(it.get())
            }
        }

        // Add modules to platform
        rootProject.allprojects.filter {
            it != rootProject && it.name != "urbo-platform" && it.name != "urbo-catalog"
        }.forEach {
            api("${it.group}:${it.name}:${it.version}")
        }
    }
}



publishing {
    publications {
        create<MavenPublication>("platform") {
            from(components["javaPlatform"])
        }
    }
}