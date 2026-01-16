package io.swcode.urbo.cms.search.index.starter

import io.swcode.urbo.cms.search.index.*
import io.swcode.urbo.cms.search.meili.api.SearchIndexConfig
import io.swcode.urbo.cms.search.meili.api.SearchIndexerAdapter
import io.swcode.urbo.command.api.CommandBus
import io.swcode.urbo.command.api.CommandRegistry
import jakarta.annotation.PostConstruct
import org.springframework.boot.autoconfigure.AutoConfiguration
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Lazy
import tools.jackson.databind.ObjectMapper

@AutoConfiguration
@ConditionalOnBean(SearchIndexConfig::class)
class SearchIndexAutoConfiguration(
    private val commandRegistry: CommandRegistry
) {
    @Bean
    @ConditionalOnMissingBean
    fun searchIndexService(
        @Lazy commandBus: CommandBus,
        objectMapper: ObjectMapper,
        searchIndexConfigs: List<SearchIndexConfig>,
    ): SearchIndexService {
        return SearchIndexService(commandBus, objectMapper, searchIndexConfigs)
    }

    @Bean
    @ConditionalOnMissingBean
    fun searchIndexEntityListener() = SearchIndexEntityListener()

    @Bean
    @ConditionalOnMissingBean
    fun updateSearchIndexCommandHandler(searchIndexerAdapter: SearchIndexerAdapter) =
        UpdateSearchIndexCommandHandler(searchIndexerAdapter)

    @Bean
    @ConditionalOnMissingBean
    fun deleteSearchIndexCommandHandler(searchIndexerAdapter: SearchIndexerAdapter) =
        DeleteSearchIndexCommandHandler(searchIndexerAdapter)

    @PostConstruct
    fun registerSearchIndexCommands() {
        commandRegistry.registerCommand(UpdateSearchIndexCommand::class)
        commandRegistry.registerCommand(DeleteSearchIndexCommand::class)
    }
}