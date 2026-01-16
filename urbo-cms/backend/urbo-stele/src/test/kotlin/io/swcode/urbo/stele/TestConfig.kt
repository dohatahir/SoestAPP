package io.swcode.urbo.stele

import io.mockk.mockk
import io.swcode.urbo.cms.search.meili.api.SearchIndexerAdapter
import io.swcode.urbo.command.api.CommandBus
import io.swcode.urbo.command.api.CommandRegistry
import io.swcode.urbo.testsupport.CommandBusStub
import io.swcode.urbo.user.management.TestUserContextService
import io.swcode.urbo.user.management.domain.user.userContext.UserContextService
import io.swcode.urbo.web.UrboWebConfig
import org.springframework.boot.SpringBootConfiguration
import org.springframework.boot.autoconfigure.EnableAutoConfiguration
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Import
import org.springframework.context.annotation.Primary

@SpringBootConfiguration
@EnableAutoConfiguration
@Import(SteleConfiguration::class, UrboWebConfig::class)
class TestConfig {

    @Bean
    @Primary
    fun testUserContextService(): UserContextService {
        return TestUserContextService()
    }

    @Bean
    fun commandRegistry(): CommandRegistry {
        return mockk(relaxed = true)
    }

    @Bean
    fun commandBus(): CommandBus {
        return CommandBusStub()
    }

    @Bean
    fun searchIndexerAdapter(): SearchIndexerAdapter = mockk()
}