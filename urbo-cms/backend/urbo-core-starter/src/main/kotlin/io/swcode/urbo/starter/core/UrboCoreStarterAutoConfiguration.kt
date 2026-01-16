package io.swcode.urbo.starter.core

import io.swcode.urbo.cms.CoreConfiguration
import io.swcode.urbo.cms.image.processing.ImageProcessingConfig
import io.swcode.urbo.cms.queue.QueueConfiguration
import io.swcode.urbo.cms.search.meili.MeiliSearchConfig
import io.swcode.urbo.command.CommandConfiguration
import io.swcode.urbo.keycloak.KeycloakAdapterConfiguration
import io.swcode.urbo.legal.LegalConfiguration
import io.swcode.urbo.web.UrboWebConfig
import org.springframework.boot.autoconfigure.AutoConfiguration
import org.springframework.context.annotation.Import
import org.springframework.scheduling.annotation.EnableAsync

@AutoConfiguration
@Import(
    CoreConfiguration::class,
    CommandConfiguration::class,
    ImageProcessingConfig::class,
    MeiliSearchConfig::class,
    QueueConfiguration::class,
    LegalConfiguration::class,
    KeycloakAdapterConfiguration::class,
    UrboWebConfig::class,
)
// required for meilisearch
@EnableAsync
class UrboCoreStarterAutoConfiguration {
}
