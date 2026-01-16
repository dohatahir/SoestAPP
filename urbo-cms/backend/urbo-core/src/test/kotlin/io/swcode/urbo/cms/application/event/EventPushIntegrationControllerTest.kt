package io.swcode.urbo.cms.application.event

import io.kotest.matchers.shouldBe
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.cms.application.event.dto.ContactPointPushRequest
import io.swcode.urbo.cms.application.event.dto.CoordinatesPushRequest
import io.swcode.urbo.cms.application.event.dto.EventPushIntegrationRequest
import io.swcode.urbo.cms.application.event.dto.LocationPushRequest
import io.swcode.urbo.cms.application.event.dto.OccurrencePushRequest
import io.swcode.urbo.cms.application.event.dto.OfferPushRequest
import io.swcode.urbo.cms.application.news.dto.ImagePushRequest
import io.swcode.urbo.cms.domain.model.event.EventRepository
import io.swcode.urbo.cms.domain.model.event.EventStatus
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.security.test.context.support.WithMockUser
import org.springframework.test.web.servlet.post
import java.time.Instant

class EventPushIntegrationControllerTest : BaseControllerTest() {

    @Autowired
    private lateinit var eventRepository: EventRepository

    @Test
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should create a new Event via integration`() {
        val dto = EventPushIntegrationRequest(
            title = "N8n Event Title",
            subTitle = "Event Subtitle",
            description = "Event description from N8n",
            image = ImagePushRequest(url = "http://example.com/event-img.png"),
            location = LocationPushRequest(
                locationName = "Event Location",
                streetAddress = "123 Event St",
                postalCode = "12345",
                city = "Event City",
                coordinates = CoordinatesPushRequest(
                    latitude = 12.345,
                    longitude = 67.890
                )
            ),
            contactPoint = ContactPointPushRequest(
                telephone = "123-456-7890",
                email = "event@example.com"
            ),
            offer = OfferPushRequest(
                url = "http://example.com/tickets",
                price = "10.00 EUR",
                availability = "Available",
                description = "Ticket description"
            ),
            sourceCategories = listOf("Festival", "Music"),
            occurrences = listOf(
                OccurrencePushRequest(
                    externalId = "occ-ext-1",
                    status = EventStatus.SCHEDULED,
                    startAt = Instant.parse("2025-06-15T18:00:00Z"),
                    endAt = Instant.parse("2025-06-15T22:00:00Z"),
                    source = "TestEventSource",
                )
            ),
            apiSource = "api-source"
        )

        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/events") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }.andExpect { status { isOk() } }

        eventRepository.count() shouldBe 1
    }

    @Test
    @WithMockUser()
    fun `should forbid when missing permission`() {
        val dto = EventPushIntegrationRequest(
            title = "Should Not Create",
            location = LocationPushRequest(
                locationName = "X",
                city = "X"
            ),
            occurrences = listOf(
                OccurrencePushRequest(
                    externalId = "should-not",
                    startAt = Instant.now(),
                    endAt = Instant.now().plusSeconds(3600),
                    source = "X"
                )
            ),
            apiSource = "api-source"
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/events") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isForbidden() } }
    }
}
