package io.swcode.urbo.cms.queue

import io.swcode.urbo.flyway.UrboFlywayModule
import org.springframework.stereotype.Component

@Component
open class QueueFlywayModule : UrboFlywayModule {
    override val moduleName: String
        get() = "urbo-queue"
    override val migrationLocation: String
        get() = "classpath:db/migration/urbo-queue"
}