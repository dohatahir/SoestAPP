package io.swcode.urbo.notification.subscription.application

import io.swcode.urbo.permission.adapter.Permission
import io.swcode.urbo.permission.adapter.UserManagementPermissionProvider
import org.springframework.stereotype.Component

@Component
class NotificationSubscriptionPermissionProvider: UserManagementPermissionProvider {
    override val permissions: List<Permission>
        get() = NotificationSubscriptionPermission.entries

}

enum class NotificationSubscriptionPermission : Permission {
    NOTIFICATION_SUBSCRIBER_READ,
    NOTIFICATION_SUBSCRIBER_WRITE;

    override val value: String
        get() = name
}