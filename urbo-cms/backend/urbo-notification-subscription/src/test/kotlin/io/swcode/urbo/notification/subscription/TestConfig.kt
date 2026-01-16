package io.swcode.urbo.notification.subscription

import io.mockk.mockk
import io.swcode.urbo.cms.notification.api.Notification
import io.swcode.urbo.cms.notification.api.NotificationAdapter
import io.swcode.urbo.command.api.CommandBus
import io.swcode.urbo.user.management.UserManagementTestConfig
import io.swcode.urbo.web.UrboWebConfig
import org.springframework.boot.SpringBootConfiguration
import org.springframework.boot.autoconfigure.EnableAutoConfiguration
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Import
import java.util.concurrent.ConcurrentLinkedQueue

@SpringBootConfiguration
@EnableAutoConfiguration
@Import(value = [NotificationSubscriptionConfig::class, UrboWebConfig::class, UserManagementTestConfig::class])
class TestConfig {

    @Bean
    fun notificationAdapter(): NotificationAdapter {
        return NotificationAdapterStub()
    }

    @Bean
    fun commandBus(): CommandBus {
        return mockk<CommandBus>(relaxed = true)
    }
}

class NotificationAdapterStub : NotificationAdapter {
    private val notifications: ConcurrentLinkedQueue<Notification> = ConcurrentLinkedQueue()

    override fun sendNotification(notification: Notification) {
        notifications.add(notification)
    }

    fun clearNotifications() {
        notifications.clear()
    }

    fun getNotifications(): List<Notification> {
        return notifications.toList()
    }
}