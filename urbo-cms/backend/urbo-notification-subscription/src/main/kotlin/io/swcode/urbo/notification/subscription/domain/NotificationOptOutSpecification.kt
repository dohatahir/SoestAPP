package io.swcode.urbo.notification.subscription.domain

import org.springframework.data.jpa.domain.Specification
import java.util.UUID

object NotificationOptOutSpecification {
    fun findByUserIds(userIds: List<UUID>): Specification<NotificationOptOut> = Specification { root, _, builder ->
        if(userIds.isEmpty()) {
            builder.conjunction()
        } else {
            @Suppress("kotlin:S6518")
            root.get<UUID>("userId").`in`(userIds)
        }
    }
}