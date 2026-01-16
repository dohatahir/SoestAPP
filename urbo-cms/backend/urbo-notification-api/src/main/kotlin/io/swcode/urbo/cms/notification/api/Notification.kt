package io.swcode.urbo.cms.notification.api

import java.time.LocalDateTime

data class Notification(
    val recipient: String,
    val subject: String,
    val message: String,
    val date: LocalDateTime,
    val metadata: Map<String, Any> = emptyMap()
)
