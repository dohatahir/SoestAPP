package io.swcode.urbo.cms.notification.sendinblue

import io.swcode.urbo.cms.notification.api.Notification
import io.swcode.urbo.cms.notification.api.NotificationAdapter
import io.swcode.urbo.common.logging.createLogger
import org.springframework.context.annotation.Profile
import org.springframework.stereotype.Component

@Profile("!prod")
@Component
class SendinblueNotificationAdapterMock : NotificationAdapter {
    companion object {
        private val logger = createLogger()
    }

    override fun sendNotification(notification: Notification) {
        logger.info("Notification ${notification.subject} to ${notification.recipient}")
    }
}