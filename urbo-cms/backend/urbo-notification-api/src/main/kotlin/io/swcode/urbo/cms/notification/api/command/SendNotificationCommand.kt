package io.swcode.urbo.cms.notification.api.command

import io.swcode.urbo.cms.notification.api.NotificationType
import io.swcode.urbo.command.api.Command
import java.time.Instant

data class SendNotificationCommand(
    val notificationType: NotificationType,
    val subject: String,
    val message: String,
    val date: Instant,
    val metadata: Map<String, Any> = emptyMap()
) : Command
