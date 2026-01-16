package io.swcode.urbo.cms.application.waste

import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.cms.application.waste.dto.WasteDatePushRequest
import io.swcode.urbo.cms.application.waste.dto.WastePushIntegrationRequest
import io.swcode.urbo.cms.domain.model.waste.WasteType
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import org.springframework.http.MediaType
import org.springframework.security.test.context.support.WithMockUser
import org.springframework.test.web.servlet.post
import java.time.Instant

class WastePushIntegrationControllerTest : BaseControllerTest() {

    @Test
    @DisplayName("Should create a new WasteCollectionLocation via integration")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should create a new WasteCollectionLocation via integration`() {
        val dto = WastePushIntegrationRequest(
            wasteId = "waste-ext-1",
            city = "Test City",
            street = "123 Test Street",
            collectionDates = listOf(
                WasteDatePushRequest(
                    date = Instant.parse("2025-05-20T12:00:00Z"),
                    wasteType = WasteType.WASTEPAPER
                ),
                WasteDatePushRequest(
                    date = Instant.parse("2025-05-27T12:00:00Z"),
                    wasteType = WasteType.BIOWASTE
                )
            )
        )

        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/wastes") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isOk() } }
    }

    @Test
    @DisplayName("Should forbid when missing PUSH_INTEGRATION permission")
    @WithMockUser(authorities = [])
    fun `should forbid when missing PUSH_INTEGRATION permission`() {
        val dto = WastePushIntegrationRequest(
            wasteId = "should-not-create",
            city = "X",
            street = "X",
            collectionDates = emptyList()
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/wastes") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isForbidden() } }
    }

    @Test
    @DisplayName("Should reject request with empty required fields")
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should reject request with empty required fields`() {
        val dto = WastePushIntegrationRequest(
            wasteId = "",
            city = "",
            street = "",
            collectionDates = emptyList()
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/wastes") {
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
        val dto = WastePushIntegrationRequest(
            wasteId = "waste-id",
            city = "City",
            street = longString,
            collectionDates = emptyList()
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/wastes") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isBadRequest() } }
    }
}
