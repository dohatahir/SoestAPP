package io.swcode.urbo.stele.application

import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.common.shared.GeoCoordinates
import io.swcode.urbo.stele.application.dto.CreateSteleDto
import io.swcode.urbo.stele.application.dto.UpdateSteleDto
import io.swcode.urbo.stele.domain.Stele
import io.swcode.urbo.stele.domain.steleconfiguration.SteleConfiguration
import io.swcode.urbo.stele.testutil.SteleTestDataProvider
import io.swcode.urbo.testsupport.OpenApiValidation
import org.hamcrest.Matchers.`is`
import org.hamcrest.Matchers.notNullValue
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.delete
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.post
import org.springframework.test.web.servlet.put

@WithUserContext(permissions = [StelePermission.STELE_WRITE])
@OpenApiValidation
class SteleControllerTest : BaseControllerTest() {

    @Autowired
    private lateinit var steleTestDataProvider: SteleTestDataProvider

    private lateinit var testSteleConfiguration: SteleConfiguration
    private lateinit var testStele: Stele

    @BeforeEach
    fun setup() {
        testSteleConfiguration = steleTestDataProvider.createSteleConfiguration(
            name = "Test Stele Configuration",
            tickerEnabled = true,
            tickerFilter = "category:news"
        )
        
        testStele = steleTestDataProvider.createStele(
            name = "Test Stele",
            latitude = 52.520008,
            longitude = 13.404954,
            steleConfiguration = testSteleConfiguration
        )
    }

    @Test
    fun `should get all steles`() {
        mockMvc.get("/v1/steles")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.content.size()", `is`(1))
                jsonPath("$.content[0].id", `is`(testStele.id.toString()))
                jsonPath("$.content[0].name", `is`("Test Stele"))
                jsonPath("$.content[0].geolocation.latitude", `is`(52.520008))
                jsonPath("$.content[0].geolocation.longitude", `is`(13.404954))
                jsonPath("$.content[0].steleConfigurationId", `is`(testSteleConfiguration.id.toString()))
            }
    }

    @Test
    fun `should get stele by id`() {
        mockMvc.get("/v1/steles/${testStele.id}")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", `is`(testStele.id.toString()))
                jsonPath("$.name", `is`("Test Stele"))
                jsonPath("$.geolocation.latitude", `is`(52.520008))
                jsonPath("$.geolocation.longitude", `is`(13.404954))
                jsonPath("$.steleConfigurationId", `is`(testSteleConfiguration.id.toString()))
            }
    }

    @Test
    fun `should create stele`() {
        val createDto = CreateSteleDto(
            name = "New Stele",
            geolocation = GeoCoordinates(53.551086, 9.993682),
            steleConfigurationId = testSteleConfiguration.id
        )

        mockMvc.post("/v1/steles") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(createDto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", notNullValue())
                jsonPath("$.name", `is`("New Stele"))
                jsonPath("$.geolocation.latitude", `is`(53.551086))
                jsonPath("$.geolocation.longitude", `is`(9.993682))
                jsonPath("$.steleConfigurationId", `is`(testSteleConfiguration.id.toString()))
            }
    }

    @Test
    fun `should update stele`() {
        val updateDto = UpdateSteleDto(
            name = "Updated Stele",
            geolocation = GeoCoordinates(48.137154, 11.576124),
            steleConfigurationId = testSteleConfiguration.id
        )

        mockMvc.put("/v1/steles/${testStele.id}") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(updateDto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", `is`(testStele.id.toString()))
                jsonPath("$.name", `is`("Updated Stele"))
                jsonPath("$.geolocation.latitude", `is`(48.137154))
                jsonPath("$.geolocation.longitude", `is`(11.576124))
                jsonPath("$.steleConfigurationId", `is`(testSteleConfiguration.id.toString()))
            }
    }

    @Test
    fun `should delete stele`() {
        mockMvc.delete("/v1/steles/${testStele.id}")
            .andExpect { status { isNoContent() } }

        mockMvc.get("/v1/steles/${testStele.id}")
            .andExpect { status { isNotFound() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should not allow creating stele without write permission`() {
        val createDto = CreateSteleDto(
            name = "New Stele",
            geolocation = GeoCoordinates(53.551086, 9.993682),
            steleConfigurationId = testSteleConfiguration.id
        )

        mockMvc.post("/v1/steles") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(createDto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isForbidden() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should not allow updating stele without write permission`() {
        val updateDto = UpdateSteleDto(
            name = "Updated Stele",
            geolocation = GeoCoordinates(48.137154, 11.576124),
            steleConfigurationId = testSteleConfiguration.id
        )

        mockMvc.put("/v1/steles/${testStele.id}") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(updateDto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isForbidden() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should not allow deleting stele without write permission`() {
        mockMvc.delete("/v1/steles/${testStele.id}")
            .andExpect { status { isForbidden() } }
    }
}