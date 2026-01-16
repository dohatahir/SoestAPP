package io.swcode.urbo.cms.search.index

import io.swcode.urbo.cms.search.meili.api.SearchIndexConfig
import io.swcode.urbo.cms.search.meili.api.SearchIndexedEntity
import io.swcode.urbo.command.api.CommandBus
import tools.jackson.databind.ObjectMapper
import tools.jackson.module.kotlin.convertValue

open class SearchIndexService(
    private val commandBus: CommandBus,
    private val objectMapper: ObjectMapper,
    private val searchIndexConfigs: List<SearchIndexConfig>
) {

    open fun updateSearchIndex(entity: SearchIndexedEntity) {
        val indexes = searchIndexConfigs
            .flatMap { it.getIndexesByEntityName(entity::class.simpleName!!) }

        indexes.forEach { index ->
            val dto = index.mapper(entity)
            val payload = objectMapper.convertValue<Map<String, Any>>(dto) + ("visible" to entity.visible)
            commandBus.submitAsyncCommand(
                UpdateSearchIndexCommand(index.uid, payload)
            )
        }
    }

    open fun removeFromSearchIndex(entity: SearchIndexedEntity) {
        val indexes = searchIndexConfigs
            .flatMap { it.getIndexesByEntityName(entity::class.simpleName!!) }

        indexes.forEach { index ->
            commandBus.submitAsyncCommand(
                DeleteSearchIndexCommand(index.uid, index.idDeletionSelector(entity))
            )
        }
    }
}