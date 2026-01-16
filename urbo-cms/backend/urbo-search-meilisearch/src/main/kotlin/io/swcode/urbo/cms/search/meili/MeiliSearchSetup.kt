package io.swcode.urbo.cms.search.meili

import com.meilisearch.sdk.Client
import com.meilisearch.sdk.exceptions.MeilisearchException
import com.meilisearch.sdk.model.TaskStatus
import io.swcode.urbo.cms.search.meili.api.SearchIndexConfig
import io.swcode.urbo.common.logging.createLogger
import org.springframework.boot.context.event.ApplicationReadyEvent
import org.springframework.context.event.EventListener
import org.springframework.scheduling.annotation.Async
import org.springframework.stereotype.Component

@Component
open class MeiliSearchSetup(
    private val searchIndexConfigs: List<SearchIndexConfig>,
    private val client: Client,
) {

    companion object {
        private val logger = createLogger()
        private const val MAX_RETRIES = 10
    }

    @Async
    @EventListener(ApplicationReadyEvent::class)
    open fun onApplicationReady() {
        try {
            searchIndexConfigs
                .flatMap { it.indexes }
                .forEach { index ->
                    createIndex(index.uid, index.primaryKey)
                    configureIndex(index)
                }
        } catch (e: Exception) {
            logger.error("Failed to create or configure index", e)
        }
    }

    private fun createIndex(uid: String, primaryKey: String) {
        try {
            client.getIndex(uid)
        } catch (e: MeilisearchException) {
            logger.info("Create search index for $uid")
            val taskInfo = client.createIndex(uid, primaryKey)

            var retries = 0
            while (client.getTask(taskInfo.taskUid).status != TaskStatus.SUCCEEDED && retries < MAX_RETRIES) {
                logger.info("Create search index for $uid not finished yet, taskId=${taskInfo.taskUid}")
                Thread.sleep(200)
                retries++
            }
        }
    }

    private fun configureIndex(index: SearchIndexConfig.Index) {
        try {
            val filterables = (index.filterableAttributes ?: listOf())
                .plus("tenantIdentifier")
                .plus("visible")
                .distinct()

            client.index(index.uid).apply {
                if(index.sort != null && index.sort!!.any { it !in sortableAttributesSettings  }) {
                    updateSortableAttributesSettings(index.sort!!.toTypedArray())
                    logger.info("Index: index ${index.uid}: configured sortableAttributes")
                }
                if(index.distinct != null && (distinctAttributeSettings == null || !distinctAttributeSettings.contains(index.distinct!!))) {
                    updateDistinctAttributeSettings(index.distinct)
                    logger.info("Index: index ${index.uid}: configured distinctAttributes")
                }
                if(filterables.any { it !in filterableAttributesSettings }) {
                    updateFilterableAttributesSettings(filterables.toTypedArray())
                    logger.info("Index: index ${index.uid}: configured filterableAttributes")
                }
            }
        } catch (e: Exception) {
            logger.error("Failed to configure index ${index.uid}", e)
        }
    }
}