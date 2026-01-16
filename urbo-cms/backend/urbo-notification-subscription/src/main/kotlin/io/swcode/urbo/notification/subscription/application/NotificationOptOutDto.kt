package io.swcode.urbo.notification.subscription.application

import io.swcode.urbo.cms.notification.api.NotificationType
import io.swcode.urbo.notification.subscription.domain.NotificationOptOut
import java.time.Instant
import java.util.UUID

data class NotificationOptOutRequestDto(
    val userId: UUID,
    val notificationType: NotificationType
)

data class NotificationOptOutResponseDto(
    val id: UUID,
    val userId: UUID,
    val notificationType: NotificationType,
    val createdAt: Instant,
) {
    companion object {
        fun fromEntity(optOut: NotificationOptOut): NotificationOptOutResponseDto {
            return NotificationOptOutResponseDto(
                id = optOut.id,
                userId = optOut.userId,
                notificationType = optOut.notificationType,
                createdAt = optOut.createdAt,
            )
        }
    }
}