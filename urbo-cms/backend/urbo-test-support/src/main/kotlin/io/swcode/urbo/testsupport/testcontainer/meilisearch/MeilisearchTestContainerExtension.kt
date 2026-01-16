package io.swcode.urbo.testsupport.testcontainer.meilisearch

import org.junit.jupiter.api.extension.BeforeAllCallback
import org.junit.jupiter.api.extension.ExtensionContext

class MeilisearchTestContainerExtension : BeforeAllCallback {
    override fun beforeAll(context: ExtensionContext) {
        System.setProperty("swcode.meilisearch.url", MeilisearchTestContainer.getUrl())
        System.setProperty("swcode.meilisearch.apiKey", MeilisearchTestContainer.MASTER_KEY)
        System.setProperty("swcode.meilisearch.tenantIdentifier", "test-tenant")
    }
}