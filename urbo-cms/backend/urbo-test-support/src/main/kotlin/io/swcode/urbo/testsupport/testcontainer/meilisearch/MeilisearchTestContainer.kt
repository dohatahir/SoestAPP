package io.swcode.urbo.testsupport.testcontainer.meilisearch

object MeilisearchTestContainer {
    const val MASTER_KEY = "masterKey"

    val meilisearch = MeilisearchContainer()
        .withReuse(true)
        .withMasterKey(MASTER_KEY)

    init {
        meilisearch.start()
    }

    fun getUrl() = "http://${meilisearch.host}:${meilisearch.firstMappedPort}"
}