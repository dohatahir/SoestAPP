package io.swcode.urbo.cms.notification.api

fun interface NotificationAdapter {
    fun sendNotification(notification: Notification)
}
