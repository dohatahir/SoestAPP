package io.swcode.urbo.stele.infrastructure

import io.swcode.urbo.flyway.UrboFlywayModule
import org.springframework.stereotype.Component

@Component
open class SteleFlywayMigration : UrboFlywayModule {
    override val moduleName: String
        get() = "urbo-stele"
    override val migrationLocation: String
        get() = "classpath:db/migration/urbo-stele"
}