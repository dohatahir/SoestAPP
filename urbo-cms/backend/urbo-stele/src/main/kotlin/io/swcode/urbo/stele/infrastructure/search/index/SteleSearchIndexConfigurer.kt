package io.swcode.urbo.stele.infrastructure.search.index

import io.swcode.urbo.cms.search.meili.api.SearchIndexConfig
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.stele.application.dto.SteleConfigurationResponseDto
import io.swcode.urbo.stele.application.dto.SteleResponseDto
import io.swcode.urbo.stele.domain.Stele
import io.swcode.urbo.stele.domain.steleconfiguration.SteleConfiguration
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration
open class SteleSearchIndexConfigurer {

    @Bean
    open fun steleSearchIndexConfig(): SearchIndexConfig {
        return SearchIndexConfig(
            listOf(
                SearchIndexConfig.Index(
                    entityNames = listOf(Stele::class.simpleName!!),
                    uid = "steles",
                    sort = listOf("name"),
                    filterableAttributes = listOf("name", "geolocation", "id"),
                    mapper = { entity ->
                        when (entity) {
                            is Stele -> SteleResponseDto.fromEntity(entity)
                            else -> throw UrboException("Unsupported entity type")
                        }
                    }
                ),
                SearchIndexConfig.Index(
                    entityNames = listOf(SteleConfiguration::class.simpleName!!),
                    uid = "stele-configurations",
                    sort = listOf("name"),
                    filterableAttributes = listOf("name", "id"),
                    mapper = { entity ->
                        when (entity) {
                            is SteleConfiguration -> SteleConfigurationResponseDto.fromEntity(entity)
                            else -> throw UrboException("Unsupported entity type")
                        }
                    }
                )
            )
        )
    }
}