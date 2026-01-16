package io.swcode.urbo.cms.infrastructure.flyway

import io.swcode.urbo.flyway.UrboFlywayModule
import org.springframework.stereotype.Component

@Component
class UrboCoreFlywayMigration : UrboFlywayModule {
    override val moduleName = "urbo_core"
    override val migrationLocation = "classpath:db/migration/urbo-core"
}