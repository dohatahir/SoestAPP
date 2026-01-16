package io.swcode.urbo.notification.subscription.domain.accessibility

import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeTypeOf
import io.swcode.urbo.cms.domain.model.accessibilityFeedback.event.AccessibilityFeedbackSubmittedEvent
import io.swcode.urbo.cms.notification.api.NotificationType
import io.swcode.urbo.cms.notification.api.command.SendNotificationCommand
import io.swcode.urbo.testsupport.CommandBusStub
import org.junit.jupiter.api.Test
import java.time.Instant
import java.util.UUID

class AccessibilityFeedbackSubmittedEventHandlerTest {

    private val commandBusStub = CommandBusStub()
    private val sut = AccessibilityFeedbackSubmittedEventHandler(commandBusStub)

    @Test
    fun `should fire SendNotificationCommand on AccessibilityFeedbackSubmittedEvent`() {
        val event = AccessibilityFeedbackSubmittedEvent(UUID.randomUUID(), "my answer", Instant.now())

        sut.handleAccessibilityFeedbackSubmitted(event)

        val commands = commandBusStub.getCommands()
        commands.shouldHaveSize(1)
        commands.first().also {
            it.shouldBeTypeOf<SendNotificationCommand>()
            it.notificationType.shouldBe(NotificationType.ACCESSIBILITY_FEEDBACK)
            it.subject.shouldBe(NotificationType.ACCESSIBILITY_FEEDBACK.displayName)
            it.message.shouldBe(event.answer)
        }
    }
}