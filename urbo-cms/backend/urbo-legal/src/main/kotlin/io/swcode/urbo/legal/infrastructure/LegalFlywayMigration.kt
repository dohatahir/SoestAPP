package io.swcode.urbo.legal.infrastructure

import io.swcode.urbo.flyway.UrboFlywayModule
import org.springframework.stereotype.Component

@Component
class LegalFlywayMigration : UrboFlywayModule {
    override val moduleName: String
        get() = "urbo-legal"
    override val migrationLocation: String
        get() = "classpath:db/migration/urbo-legal"
}