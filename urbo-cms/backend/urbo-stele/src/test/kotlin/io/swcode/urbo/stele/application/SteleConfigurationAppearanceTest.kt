package io.swcode.urbo.stele.application

import io.swcode.urbo.stele.testutil.SteleTestDataProvider
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.testsupport.OpenApiValidation
import org.hamcrest.Matchers.`is`
import org.hamcrest.Matchers.notNullValue
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.post
import org.springframework.test.web.servlet.put
import java.time.Duration
import java.util.*

@WithUserContext(permissions = [StelePermission.STELE_CONFIGURATION_WRITE])
@OpenApiValidation
class SteleConfigurationAppearanceTest : BaseControllerTest() {

    @Autowired
    private lateinit var data: SteleTestDataProvider

    private lateinit var folderId: UUID
    private lateinit var configId: UUID

    @BeforeEach
    fun setup() {
        folderId = data.folder(name = "Test Folder", description = "for tests").id
        val cfg = data.createSteleConfiguration(
            name = "Test Stele Configuration",
            tickerEnabled = true,
            tickerFilter = "category:news",
            slideDuration = Duration.ofSeconds(5),
            widgetCount = 1,
            folderId = folderId,
            takeCount = 3
        )
        configId = cfg.id
    }

    @Test
    fun `should get stele configuration with appearance by id`() {
        mockMvc.get("/v1/stele-configurations/$configId")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", `is`(configId.toString()))
                jsonPath("$.name", `is`("Test Stele Configuration"))
                jsonPath("$.appearance", notNullValue())
                jsonPath("$.appearance.logoTopRight", notNullValue())
                jsonPath("$.appearance.logoTopRight.url", notNullValue())
                jsonPath("$.appearance.logoTopRight.type", notNullValue())
                jsonPath("$.appearance.logoTopRight.filename", notNullValue())
                jsonPath("$.appearance.backgroundImage", notNullValue())
                jsonPath("$.appearance.backgroundImage.url", notNullValue())
                jsonPath("$.appearance.backgroundImage.type", notNullValue())
                jsonPath("$.appearance.backgroundImage.filename", notNullValue())
                jsonPath("$.appearance.sponsorLogos", notNullValue())
                jsonPath("$.appearance.sponsorLogos.size()", `is`(2))
            }
    }

    @Test
    fun `should create stele configuration with appearance`() {
        val dto = data.createSteleConfigurationDto(
            name = "New Stele Configuration",
            tickerEnabled = false,
            tickerFilter = "category:events",
            slideDurationSeconds = 10,
            folderId = folderId,
            takeCount = 5
        )

        mockMvc.post("/v1/stele-configurations") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", notNullValue())
                jsonPath("$.name", `is`("New Stele Configuration"))
                jsonPath("$.appearance", notNullValue())
                jsonPath("$.appearance.logoTopRight", notNullValue())
                jsonPath("$.appearance.logoTopRight.url", notNullValue())
                jsonPath("$.appearance.logoTopRight.type", notNullValue())
                jsonPath("$.appearance.logoTopRight.filename", notNullValue())
                jsonPath("$.appearance.backgroundImage", notNullValue())
                jsonPath("$.appearance.backgroundImage.url", notNullValue())
                jsonPath("$.appearance.backgroundImage.type", notNullValue())
                jsonPath("$.appearance.backgroundImage.filename", notNullValue())
                jsonPath("$.appearance.sponsorLogos", notNullValue())
                jsonPath("$.appearance.sponsorLogos.size()", `is`(2))
            }
    }

    @Test
    fun `should update stele configuration with appearance`() {
        val dto = data.updateSteleConfigurationDto(
            name = "Updated Stele Configuration",
            tickerEnabled = false,
            tickerFilter = "category:updated",
            slideDurationSeconds = 15,
            folderId = folderId,
            takeCount = 7
        )

        mockMvc.put("/v1/stele-configurations/$configId") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", `is`(configId.toString()))
                jsonPath("$.name", `is`("Updated Stele Configuration"))
                jsonPath("$.appearance", notNullValue())
                jsonPath("$.appearance.logoTopRight", notNullValue())
                jsonPath("$.appearance.logoTopRight.url", `is`("https://example.com/images/updated-logo.png"))
                jsonPath("$.appearance.logoTopRight.type", `is`("image/png"))
                jsonPath("$.appearance.logoTopRight.filename", `is`("updated-logo.png"))
                jsonPath("$.appearance.backgroundImage", notNullValue())
                jsonPath("$.appearance.backgroundImage.url", `is`("https://example.com/images/updated-background.jpg"))
                jsonPath("$.appearance.backgroundImage.type", `is`("image/jpeg"))
                jsonPath("$.appearance.backgroundImage.filename", `is`("updated-background.jpg"))
                jsonPath("$.appearance.sponsorLogos", notNullValue())
                jsonPath("$.appearance.sponsorLogos.size()", `is`(3))
                jsonPath("$.appearance.sponsorLogos[0].url", `is`("https://example.com/images/updated-sponsor1.png"))
                jsonPath("$.appearance.sponsorLogos[0].type", `is`("image/png"))
                jsonPath("$.appearance.sponsorLogos[0].filename", `is`("updated-sponsor1.png"))
                jsonPath("$.appearance.sponsorLogos[1].url", `is`("https://example.com/images/updated-sponsor2.png"))
                jsonPath("$.appearance.sponsorLogos[1].type", `is`("image/png"))
                jsonPath("$.appearance.sponsorLogos[1].filename", `is`("updated-sponsor2.png"))
                jsonPath("$.appearance.sponsorLogos[2].url", `is`("https://example.com/images/updated-sponsor3.png"))
                jsonPath("$.appearance.sponsorLogos[2].type", `is`("image/png"))
                jsonPath("$.appearance.sponsorLogos[2].filename", `is`("updated-sponsor3.png"))
            }
    }
}