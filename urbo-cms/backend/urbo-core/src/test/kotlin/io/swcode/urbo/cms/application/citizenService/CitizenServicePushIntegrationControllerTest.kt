package io.swcode.urbo.cms.application.citizenService

import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.cms.application.citizenService.dto.CitizenServicePushIntegrationRequest
import org.junit.jupiter.api.Test
import org.springframework.http.MediaType
import org.springframework.security.test.context.support.WithMockUser
import org.springframework.test.web.servlet.post
import org.junit.jupiter.api.DisplayName

class CitizenServicePushIntegrationControllerTest : BaseControllerTest() {

    @Test
    @DisplayName("Should create a new CitizenService via integration")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should create a new CitizenService via integration`() {
        val dto = CitizenServicePushIntegrationRequest(
            externalId = "ext-id-1",
            title = "Test Citizen Service",
            description = "This is a test citizen service",
            url = "https://example.com/service"
        )

        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/citizen-services") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isOk() } }
    }

    @Test
    @DisplayName("Should forbid when missing PUSH_INTEGRATION permission")
    @WithMockUser(authorities = [])
    fun `should forbid when missing PUSH_INTEGRATION permission`() {
        val dto = CitizenServicePushIntegrationRequest(
            externalId = "should-not-create",
            title = "Should Not Create",
            description = "This should not be created",
            url = "https://example.com/should-not-create"
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/citizen-services") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isForbidden() } }
    }

    @Test
    @DisplayName("Should reject request with invalid URL format")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with invalid URL format`() {
        val dto = CitizenServicePushIntegrationRequest(
            externalId = "invalid-url",
            title = "Invalid URL Test",
            description = "This has an invalid URL",
            url = "invalid-url-format"
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/citizen-services") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }

    @Test
    @DisplayName("Should reject request with empty required fields")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with empty required fields`() {
        val dto = CitizenServicePushIntegrationRequest(
            externalId = "",
            title = "",
            description = "",
            url = ""
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/citizen-services") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }

    @Test
    @DisplayName("Should reject request with fields exceeding maximum length")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with fields exceeding maximum length`() {
        val longString = "a".repeat(1001)
        val dto = CitizenServicePushIntegrationRequest(
            externalId = "long-fields",
            title = "Long Fields Test",
            description = longString,
            url = "https://example.com/service"
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/citizen-services") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }
}
