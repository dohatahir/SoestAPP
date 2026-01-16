package io.swcode.urbo.cms.notification.sendinblue

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties(prefix = "urbo.notification.sendinblue")
data class SendinblueProperties(
    val apiKey: String,
    val senderEmail: String,
    val senderName: String,
    val apiUrl: String = "https://api.brevo.com"
)
