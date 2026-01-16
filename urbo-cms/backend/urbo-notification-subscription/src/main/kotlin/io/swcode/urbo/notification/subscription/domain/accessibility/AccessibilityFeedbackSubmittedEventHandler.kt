package io.swcode.urbo.notification.subscription.domain.accessibility

import io.swcode.urbo.cms.domain.model.accessibilityFeedback.event.AccessibilityFeedbackSubmittedEvent
import io.swcode.urbo.cms.notification.api.NotificationType
import io.swcode.urbo.cms.notification.api.command.SendNotificationCommand
import io.swcode.urbo.command.api.CommandBus
import org.springframework.context.event.EventListener
import org.springframework.stereotype.Component

@Component
open class AccessibilityFeedbackSubmittedEventHandler(
    private val commandBus: CommandBus
) {

    @EventListener
    fun handleAccessibilityFeedbackSubmitted(event: AccessibilityFeedbackSubmittedEvent) {

        commandBus.submitAsyncCommand(
            SendNotificationCommand(
                notificationType = NotificationType.ACCESSIBILITY_FEEDBACK,
                subject = NotificationType.ACCESSIBILITY_FEEDBACK.displayName,
                message = event.answer,
                date = event.date,
                metadata = mapOf(
                    "feedbackId" to event.feedbackId.toString(),
                )
            )
        )
    }
}