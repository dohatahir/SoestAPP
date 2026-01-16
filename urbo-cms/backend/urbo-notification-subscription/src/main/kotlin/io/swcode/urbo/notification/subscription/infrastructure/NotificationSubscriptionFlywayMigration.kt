package io.swcode.urbo.notification.subscription.infrastructure

import io.swcode.urbo.flyway.UrboFlywayModule
import org.springframework.stereotype.Component

@Component
open class NotificationSubscriptionFlywayMigration : UrboFlywayModule {
    override val moduleName: String
        get() = "urbo-notification-subscription"
    override val migrationLocation: String
        get() = "classpath:db/migration/urbo-notification-subscription"
}