package io.swcode.urbo.notification.subscription.domain

import io.swcode.urbo.cms.notification.api.NotificationType
import jakarta.persistence.*
import java.time.Instant
import java.util.UUID

@Entity
@Table(name = "notification_opt_out")
class NotificationOptOut(
    @Id
    val id: UUID,

    @Column(name = "user_id")
    val userId: UUID,

    @Enumerated(EnumType.STRING)
    @Column(name = "notification_type", nullable = false)
    val notificationType: NotificationType,

    @Column(name = "created_at", nullable = false)
    val createdAt: Instant
) {
    companion object {
        fun create(userId: UUID, notificationType: NotificationType): NotificationOptOut {
            return NotificationOptOut(
                id = UUID.randomUUID(),
                userId = userId,
                notificationType = notificationType,
                createdAt = Instant.now()
            )
        }
    }

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (javaClass != other?.javaClass) return false

        other as NotificationOptOut

        return id == other.id
    }

    override fun hashCode(): Int {
        return id.hashCode()
    }
}
