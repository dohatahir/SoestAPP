package io.swcode.urbo.cms.notification.sendinblue

import io.swcode.urbo.cms.notification.api.Notification
import io.swcode.urbo.cms.notification.api.NotificationAdapter
import io.swcode.urbo.common.logging.createLogger
import org.springframework.context.annotation.Profile
import org.springframework.stereotype.Component
import tools.jackson.databind.ObjectMapper
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse

@Component
@Profile("prod")
class SendinblueNotificationAdapter(
    private val sendinblueProperties: SendinblueProperties,
    private val objectMapper: ObjectMapper
) : NotificationAdapter {

    private val httpClient = HttpClient.newBuilder().build()

    override fun sendNotification(notification: Notification) {
        try {
            val emailPayload = buildEmailPayload(notification)
            val request = buildHttpRequest(emailPayload)
            val response = httpClient.send(request, HttpResponse.BodyHandlers.ofString())

            if (response.statusCode() !in 200..299) {
                log.error("Failed to send notification via Sendinblue. Status: ${response.statusCode()}, Body: ${response.body()}")
                throw RuntimeException("Failed to send notification via Sendinblue. Status: ${response.statusCode()}")
            }

            log.info("Notification sent successfully to ${notification.recipient}")
        } catch (e: Exception) {
            log.error("Error sending notification via Sendinblue", e)
            throw RuntimeException("Error sending notification via Sendinblue", e)
        }
    }

    private fun buildEmailPayload(notification: Notification): Map<String, Any> {
        return mapOf(
            "sender" to mapOf(
                "name" to sendinblueProperties.senderName,
                "email" to sendinblueProperties.senderEmail
            ),
            "to" to listOf(
                mapOf("email" to notification.recipient)
            ),
            "subject" to notification.subject,
            "htmlContent" to notification.message
        )
    }

    private fun buildHttpRequest(payload: Map<String, Any>): HttpRequest {
        val jsonPayload = objectMapper.writeValueAsString(payload)

        return HttpRequest.newBuilder()
            .uri(URI.create("${sendinblueProperties.apiUrl}/v3/smtp/email"))
            .header("accept", "application/json")
            .header("api-key", sendinblueProperties.apiKey)
            .header("content-type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
            .build()
    }

    companion object {
        val log = createLogger()
    }
}