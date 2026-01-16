package io.swcode.urbo.cms.application.poi

import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.cms.application.poi.dto.AddressPushRequest
import io.swcode.urbo.cms.application.poi.dto.ContactPointPushRequest
import io.swcode.urbo.cms.application.poi.dto.GeoCoordinatesPushRequest
import io.swcode.urbo.cms.application.poi.dto.PoiPushIntegrationRequest
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import org.springframework.http.MediaType
import org.springframework.security.test.context.support.WithMockUser
import org.springframework.test.web.servlet.post

class PoiPushIntegrationValidationTest : BaseControllerTest() {


    @Test
    @DisplayName("Should allow null for optional fields")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should allow null for optional fields`() {
        val dto = PoiPushIntegrationRequest(
            externalId = "42",
            name = "Test",
            address = null,
            contactPoint = ContactPointPushRequest(
                telephone = null,
                email = null,
                contactPerson = null
            ),
            coordinates = GeoCoordinatesPushRequest(
                latitude = 0.0,
                longitude = 0.0
            ),
            apiSource = "bamberg.de",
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
    @DisplayName("Should reject request with empty required fields")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with empty required fields`() {
        val dto = PoiPushIntegrationRequest(
            externalId = "",
            name = "",
            address = AddressPushRequest(
                street = "",
                postalCode = "",
                city = ""
            ),
            contactPoint = ContactPointPushRequest(
                telephone = "",
                email = "",
                contactPerson = ""
            ),
            coordinates = GeoCoordinatesPushRequest(
                latitude = 0.0,
                longitude = 0.0
            ),
            apiSource = ""
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/pois") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }

    @Test
    @DisplayName("Should reject request with fields exceeding maximum length")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with fields exceeding maximum length`() {
        val longString = "a".repeat(201)
        val dto = PoiPushIntegrationRequest(
            externalId = "poi-id",
            name = longString,
            address = AddressPushRequest(
                street = "Street",
                postalCode = "12345",
                city = "City"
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
            apiSource = "TestSource"
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/pois") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }

    @Test
    @DisplayName("Should reject request with invalid nested objects")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with invalid nested objects`() {
        val dto = PoiPushIntegrationRequest(
            externalId = "poi-id",
            name = "Test POI",
            address = AddressPushRequest(
                street = "Street",
                postalCode = "12345",
                city = ""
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
            apiSource = "TestSource"
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/pois") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }
    @Test
    @DisplayName("Should reject request with invalid URL format")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with invalid URL format`() {
        val dto = PoiPushIntegrationRequest(
            externalId = "poi-id",
            name = "Test POI",
            address = AddressPushRequest(
                street = "Street",
                postalCode = "12345",
                city = "City"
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
            url = "invalid-url-format",
            apiSource = "TestSource"
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/pois") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }

    @Test
    @DisplayName("Should reject request with invalid email format")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with invalid email format`() {
        val dto = PoiPushIntegrationRequest(
            externalId = "poi-id",
            name = "Test POI",
            address = AddressPushRequest(
                street = "Street",
                postalCode = "12345",
                city = "City"
            ),
            contactPoint = ContactPointPushRequest(
                telephone = "123-456-7890",
                email = "not-an-email",
                contactPerson = "Test Person"
            ),
            coordinates = GeoCoordinatesPushRequest(
                latitude = 12.345,
                longitude = 67.890
            ),
            apiSource = "TestSource"
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/pois") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }

    @Test
    @DisplayName("Should reject request with latitude out of range")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with latitude out of range`() {
        val dto = PoiPushIntegrationRequest(
            externalId = "poi-id",
            name = "Test POI",
            address = AddressPushRequest(
                street = "Street",
                postalCode = "12345",
                city = "City"
            ),
            contactPoint = ContactPointPushRequest(
                telephone = "123-456-7890",
                email = "test@example.com",
                contactPerson = "Test Person"
            ),
            coordinates = GeoCoordinatesPushRequest(
                latitude = 100.0,  // Out of range (> 90)
                longitude = 67.890
            ),
            apiSource = "TestSource"
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/pois") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }

    @Test
    @DisplayName("Should reject request with longitude out of range")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with longitude out of range`() {
        val dto = PoiPushIntegrationRequest(
            externalId = "poi-id",
            name = "Test POI",
            address = AddressPushRequest(
                street = "Street",
                postalCode = "12345",
                city = "City"
            ),
            contactPoint = ContactPointPushRequest(
                telephone = "123-456-7890",
                email = "test@example.com",
                contactPerson = "Test Person"
            ),
            coordinates = GeoCoordinatesPushRequest(
                latitude = 45.0,
                longitude = -190.0  // Out of range (< -180)
            ),
            apiSource = "TestSource"
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/pois") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }
}
