package io.swcode.urbo.cms.infrastructure.search.index

import io.swcode.urbo.cms.application.feed.EventFeed
import io.swcode.urbo.cms.application.feed.NewsFeed
import io.swcode.urbo.cms.domain.model.citizenService.CitizenService
import io.swcode.urbo.cms.domain.model.event.EventOccurrence
import io.swcode.urbo.cms.domain.model.news.News
import io.swcode.urbo.cms.domain.model.poi.Poi
import io.swcode.urbo.cms.domain.model.waste.WasteCollectionLocation
import io.swcode.urbo.cms.search.meili.api.SearchIndexConfig
import io.swcode.urbo.common.error.UrboException
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration
open class SearchIndexConfigurer {

    @Bean
    open fun searchIndexedConfig(): SearchIndexConfig {
        return SearchIndexConfig(
            listOf(
                SearchIndexConfig.Index(
                    entityNames = listOf(WasteCollectionLocation::class.simpleName!!),
                    uid = "waste-collection-locations",
                    mapper = SearchIndexEntityMapper::map
                ),
                SearchIndexConfig.Index(
                    entityNames = listOf(EventOccurrence::class.simpleName!!),
                    uid = "grouped-feed-events",
                    sort = listOf("startAt", "title", "endAt", "startAtUnix", "endAtUnix"),
                    filterableAttributes = listOf("startAtUnix", "title", "endAtUnix", "categoryIds"),
                    distinct = "id",
                    primaryKey = "eventOccurrenceId",
                    mapper = SearchIndexEntityMapper::map,
                ),
                SearchIndexConfig.Index(
                    entityNames = listOf(News::class.simpleName!!),
                    uid = "news",
                    sort = listOf("unixTimestamp", "date"),
                    filterableAttributes = listOf(
                        "source",
                        "categories.id",
                        "highlight",
                        "highlighted",
                        "id",
                        "unixTimestamp"
                    ),
                    mapper = SearchIndexEntityMapper::map
                ),
                SearchIndexConfig.Index(
                    entityNames = listOf(Poi::class.simpleName!!),
                    filterableAttributes = listOf("categories.id", "type"),
                    uid = "pois",
                    mapper = SearchIndexEntityMapper::map
                ),
                SearchIndexConfig.Index(
                    entityNames = listOf(CitizenService::class.simpleName!!),
                    uid = "citizen-services",
                    sort = listOf("title", "url", "description"),
                    filterableAttributes = listOf("favorite"),
                    mapper = SearchIndexEntityMapper::map
                ),
                SearchIndexConfig.Index(
                    entityNames = listOf(EventOccurrence::class.simpleName!!, News::class.simpleName!!),
                    uid = "feed",
                    sort = listOf("publishedDate"),
                    filterableAttributes = listOf("source", "categoryIds", "type", "startAtUnix", "publishedDateUnix"),
                    mapper = { entity ->
                        when (entity) {
                            is EventOccurrence -> EventFeed.fromDomain(entity)
                            is News -> NewsFeed.fromDomain(entity)
                            else -> throw UrboException("Unsupported entity type")
                        }
                    },
                    idDeletionSelector = { entity ->
                        when (entity) {
                            is EventOccurrence -> entity.event.id.toString()
                            else -> entity.id.toString()
                        }
                    }
                )
            )
        )
    }
}