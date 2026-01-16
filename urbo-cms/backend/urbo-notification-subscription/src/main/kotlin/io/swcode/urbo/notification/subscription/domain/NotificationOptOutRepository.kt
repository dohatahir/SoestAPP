package io.swcode.urbo.notification.subscription.domain

import io.swcode.urbo.cms.notification.api.NotificationType
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.JpaSpecificationExecutor
import java.util.UUID

interface NotificationOptOutRepository : JpaRepository<NotificationOptOut, UUID>,
    JpaSpecificationExecutor<NotificationOptOut> {
    fun findByUserIdAndNotificationType(userId: UUID, notificationType: NotificationType): NotificationOptOut?
    fun findByNotificationType(notificationType: NotificationType): List<NotificationOptOut>
}
