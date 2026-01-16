package io.swcode.urbo.notification.subscription

import io.swcode.urbo.cms.notification.api.Notification
import io.swcode.urbo.cms.notification.api.NotificationAdapter
import io.swcode.urbo.cms.notification.api.command.SendNotificationCommand
import io.swcode.urbo.notification.subscription.domain.NotificationOptOutService
import io.swcode.urbo.command.api.CommandHandler
import io.swcode.urbo.common.date.toBerlinLocalDateTime
import io.swcode.urbo.common.logging.createLogger
import io.swcode.urbo.user.management.domain.user.UserRepository
import org.springframework.stereotype.Component

@Component
open class SendNotificationCommandHandler(
    private val userRepository: UserRepository,
    private val notificationOptOutService: NotificationOptOutService,
    private val notificationAdapter: NotificationAdapter
) : CommandHandler<SendNotificationCommand> {

    override fun handle(command: SendNotificationCommand) {
        val allUsers = userRepository.findAll()

        val optedOutUserIds = notificationOptOutService.findByNotificationType(command.notificationType).map { it.userId }

        val eligibleUsers = allUsers.filter { user -> user.id !in optedOutUserIds }

        if (eligibleUsers.isEmpty()) {
            log.debug(
                "No eligible users found for notification type: {} (all users opted out or no users exist)",
                command.notificationType
            )
            return
        }

        log.debug(
            "Sending notifications to {} users for type {} ({} users opted out)",
            eligibleUsers.size,
            command.notificationType,
            optedOutUserIds.size
        )

        eligibleUsers.forEach { user ->
            try {
                val notification = Notification(
                    recipient = user.email,
                    subject = command.subject,
                    message = command.message,
                    date = command.date.toBerlinLocalDateTime(),
                    metadata = command.metadata + mapOf(
                        "userName" to "${user.firstName} ${user.lastName}",
                        "userId" to user.id.toString(),
                        "notificationType" to command.notificationType
                    )
                )

                notificationAdapter.sendNotification(notification)
                log.info("Notification sent to ${user.email} for type ${command.notificationType}")
            } catch (e: Exception) {
                log.error("Failed to send notification to ${user.email}", e)
            }
        }
    }

    companion object {
        val log = createLogger()
    }
}
