package io.swcode.urbo.user.management.infrastructure

import io.swcode.urbo.flyway.UrboFlywayModule
import org.springframework.stereotype.Component

@Component
open class UserManagementFlywayMigration : UrboFlywayModule {
    override val moduleName: String
        get() = "urbo-user-management"
    override val migrationLocation: String
        get() = "classpath:db/migration/urbo-user-management"
}