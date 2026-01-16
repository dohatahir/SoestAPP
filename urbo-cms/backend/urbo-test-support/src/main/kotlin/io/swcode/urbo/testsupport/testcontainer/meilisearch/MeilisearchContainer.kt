package io.swcode.urbo.testsupport.testcontainer.meilisearch

import org.testcontainers.containers.GenericContainer
import org.testcontainers.utility.DockerImageName

class MeilisearchContainer(val image: String = "getmeili/meilisearch:latest") : GenericContainer<MeilisearchContainer>(DockerImageName.parse(image)) {
    companion object {
        const val MEILISEARCH_DEFAULT_PORT: Int = 7700
    }

    init {
        this.addExposedPort(MEILISEARCH_DEFAULT_PORT)
    }

    fun withMasterKey(masterKey: String): MeilisearchContainer {
        this.withEnv("MEILI_MASTER_KEY", masterKey)
        return this
    }
}