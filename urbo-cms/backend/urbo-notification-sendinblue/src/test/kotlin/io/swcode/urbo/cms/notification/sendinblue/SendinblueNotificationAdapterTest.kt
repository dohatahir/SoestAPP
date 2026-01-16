package io.swcode.urbo.cms.notification.sendinblue

import com.github.tomakehurst.wiremock.client.WireMock.*
import com.github.tomakehurst.wiremock.junit5.WireMockTest
import io.swcode.urbo.cms.notification.api.Notification
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import tools.jackson.databind.ObjectMapper
import java.time.LocalDateTime

@WireMockTest(httpPort = 8089)
class SendinblueNotificationAdapterTest {

    private lateinit var adapter: SendinblueNotificationAdapter
    private lateinit var objectMapper: ObjectMapper
    private lateinit var properties: SendinblueProperties

    @BeforeEach
    fun setup() {
        objectMapper = ObjectMapper()
        properties = SendinblueProperties(
            apiKey = "test-api-key",
            senderEmail = "test@example.com",
            senderName = "Test Sender",
            apiUrl = "http://localhost:8089"
        )
        adapter = SendinblueNotificationAdapter(properties, objectMapper)
    }

    @Test
    fun `should send notification successfully`() {
        stubFor(
            post(urlEqualTo("/v3/smtp/email"))
                .withHeader("api-key", equalTo("test-api-key"))
                .withHeader("content-type", equalTo("application/json"))
                .withHeader("accept", equalTo("application/json"))
                .willReturn(
                    aResponse()
                        .withStatus(201)
                        .withHeader("Content-Type", "application/json")
                        .withBody("""{"messageId": "test-message-id"}""")
                )
        )

        val notification = Notification(
            recipient = "recipient@example.com",
            subject = "Test notification",
            message = "<p>Test notification message</p>",
            date = LocalDateTime.of(2025, 10, 8, 10, 30),
            metadata = mapOf("key" to "value")
        )

        adapter.sendNotification(notification)

        verify(
            postRequestedFor(urlEqualTo("/v3/smtp/email"))
                .withHeader("api-key", equalTo("test-api-key"))
                .withRequestBody(matchingJsonPath("$.sender.email", equalTo("test@example.com")))
                .withRequestBody(matchingJsonPath("$.sender.name", equalTo("Test Sender")))
                .withRequestBody(matchingJsonPath("$.to[0].email", equalTo("recipient@example.com")))
                .withRequestBody(matchingJsonPath("$.subject", containing("Test notification")))
                .withRequestBody(matchingJsonPath("$.htmlContent", equalTo("<p>Test notification message</p>")))
        )
    }

    @Test
    fun `should throw exception when API returns error`() {
        stubFor(
            post(urlEqualTo("/v3/smtp/email"))
                .willReturn(
                    aResponse()
                        .withStatus(400)
                        .withHeader("Content-Type", "application/json")
                        .withBody("""{"code": "invalid_parameter", "message": "Invalid email"}""")
                )
        )

        val notification = Notification(
            recipient = "invalid-email",
            subject = "Test notification",
            message = "Test message",
            date = LocalDateTime.now(),
            metadata = emptyMap()
        )

        assertThrows<RuntimeException> {
            adapter.sendNotification(notification)
        }

        verify(postRequestedFor(urlEqualTo("/v3/smtp/email")))
    }

    @Test
    fun `should throw exception when API is unreachable`() {
        val notification = Notification(
            recipient = "test@example.com",
            subject = "Test notification",
            message = "Test message",
            date = LocalDateTime.now(),
            metadata = emptyMap()
        )

        assertThrows<RuntimeException> {
            adapter.sendNotification(notification)
        }
    }

    @Test
    fun `should include all notification fields in email payload`() {
        stubFor(
            post(urlEqualTo("/v3/smtp/email"))
                .willReturn(
                    aResponse()
                        .withStatus(201)
                        .withBody("""{"messageId": "test-id"}""")
                )
        )

        val date = LocalDateTime.of(2025, 10, 8, 15, 45)
        val notification = Notification(
            recipient = "user@test.com",
            subject = "Test notification",
            message = "<h1>Important Update</h1>",
            date = date,
            metadata = mapOf("category" to "business", "priority" to "high")
        )

        adapter.sendNotification(notification)

        verify(
            postRequestedFor(urlEqualTo("/v3/smtp/email"))
                .withRequestBody(matchingJsonPath("$.to[0].email", equalTo("user@test.com")))
                .withRequestBody(matchingJsonPath("$.htmlContent", equalTo("<h1>Important Update</h1>")))
                .withRequestBody(matchingJsonPath("$.subject", containing("Test notification")))
        )
    }
}
