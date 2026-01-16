package io.swcode.urbo.cms.application.poi

import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.cms.application.poi.dto.PoiPushIntegrationRequest
import io.swcode.urbo.cms.application.poi.dto.AddressPushRequest
import io.swcode.urbo.cms.application.poi.dto.ContactPointPushRequest
import io.swcode.urbo.cms.application.poi.dto.GeoCoordinatesPushRequest
import org.junit.jupiter.api.Test
import org.springframework.http.MediaType
import org.springframework.security.test.context.support.WithMockUser
import org.springframework.test.web.servlet.post
import java.time.Instant

class PoiPushIntegrationControllerTest : BaseControllerTest() {

    @Test
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should create a new Poi via integration`() {
        val dto = PoiPushIntegrationRequest(
            externalId = "poi-ext-1",
            name = "Test POI",
            address = AddressPushRequest(
                street = "123 Test Street",
                postalCode = "12345",
                city = "Test City"
            ),
            contactPoint = ContactPointPushRequest(
                telephone = "123-456-7890",
                email = "test@example.com",
                contactPerson = "Test Person"
            ),
            coordinates = GeoCoordinatesPushRequest(
                latitude = 12.345,
                longitude = 67.890
            ),
            dateModified = Instant.parse("2025-05-20T12:00:00Z"),
            url = "http://example.com/poi",
            apiSource = "TestSource",
            sourceCategories = listOf("Restaurant", "Cafe")
        )

        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/pois") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isOk() } }
    }

    @Test
    @WithMockUser(authorities = [])
    fun `should forbid when missing PUSH_INTEGRATION permission`() {
        val dto = PoiPushIntegrationRequest(
            externalId = "should-not-create",
            name = "X",
            address = AddressPushRequest(
                street = "X",
                postalCode = "X",
                city = "X"
            ),
            contactPoint = ContactPointPushRequest(
                telephone = "123-456-7890",
                email = "test@example.com",
                contactPerson = "Test Person"
            ),
            coordinates = GeoCoordinatesPushRequest(
                latitude = 45.0,
                longitude = 90.0
            ),
            dateModified = Instant.now(),
            url = "http://example.com/test",
            apiSource = "TestSource",
            sourceCategories = emptyList()
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/pois") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isForbidden() } }
    }
}
